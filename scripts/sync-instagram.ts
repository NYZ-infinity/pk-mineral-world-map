import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { draftToSpecimenRecord, parseInstagramCaption, type ParsedSpecimenDraft } from '../src/lib/captionParser';
import { resolveFacebookIgUserId } from '../src/lib/graphAuth';
import type { MineralDataset, RawInstagramMedia, SpecimenRecord } from '../src/types/mineral';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// ランナーが scripts/.sync-runner.mjs に出力するため ROOT は 1 階層上
const ROOT = path.resolve(__dirname, '..');
const OUTPUT_JSON = path.join(ROOT, 'public', 'data', 'minerals.json');
const THUMB_DIR = path.join(ROOT, 'public', 'thumbnails');
const GEOCODE_CACHE_FILE = path.join(ROOT, 'scripts', 'geocode-cache.json');
const WORKSPACE_PKM_ENV = path.resolve(ROOT, '..', '..', '.env', '.env.instagram-PKM');

interface GeocodeCacheEntry {
  lat: number;
  lng: number;
  source: 'nominatim' | 'country_fallback';
  cachedAt: string;
}

function parseEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const out: Record<string, string> = {};
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key) out[key] = val;
  }
  return out;
}

function loadCredentials(): { token: string; userId: string; apiMode: string; source: string } {
  const localEnv = parseEnvFile(path.join(ROOT, '.env'));
  const pkmEnv = parseEnvFile(WORKSPACE_PKM_ENV);

  let token = '';
  let source = '';
  if (process.env.INSTAGRAM_ACCESS_TOKEN?.trim()) {
    token = process.env.INSTAGRAM_ACCESS_TOKEN.trim();
    source = 'env:INSTAGRAM_ACCESS_TOKEN';
  } else if (process.env.APIKEY?.trim()) {
    token = process.env.APIKEY.trim();
    source = 'env:APIKEY';
  } else if (localEnv.INSTAGRAM_ACCESS_TOKEN?.trim()) {
    token = localEnv.INSTAGRAM_ACCESS_TOKEN.trim();
    source = '.env:INSTAGRAM_ACCESS_TOKEN';
  } else if (localEnv.APIKEY?.trim()) {
    token = localEnv.APIKEY.trim();
    source = '.env:APIKEY';
  } else if (pkmEnv.INSTAGRAM_ACCESS_TOKEN?.trim()) {
    token = pkmEnv.INSTAGRAM_ACCESS_TOKEN.trim();
    source = '.env.instagram-PKM:INSTAGRAM_ACCESS_TOKEN';
  } else if (pkmEnv.APIKEY?.trim()) {
    token = pkmEnv.APIKEY.trim();
    source = '.env.instagram-PKM:APIKEY';
  }

  const userId = (
    process.env.INSTAGRAM_USER_ID ||
    localEnv.INSTAGRAM_USER_ID ||
    pkmEnv.INSTAGRAM_USER_ID ||
    ''
  ).trim();
  const apiMode = (
    process.env.INSTAGRAM_API_MODE ||
    localEnv.INSTAGRAM_API_MODE ||
    pkmEnv.INSTAGRAM_API_MODE ||
    'auto'
  ).trim();

  return { token, userId, apiMode, source };
}

function sanitizeErrorText(text: string): string {
  return text.replace(/(EAA|IG)[A-Za-z0-9_-]{20,}/g, '[REDACTED_TOKEN]');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadGeocodeCache(): Record<string, GeocodeCacheEntry> {
  if (!fs.existsSync(GEOCODE_CACHE_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(GEOCODE_CACHE_FILE, 'utf8')) as Record<string, GeocodeCacheEntry>;
  } catch {
    return {};
  }
}

function saveGeocodeCache(cache: Record<string, GeocodeCacheEntry>): void {
  fs.mkdirSync(path.dirname(GEOCODE_CACHE_FILE), { recursive: true });
  fs.writeFileSync(GEOCODE_CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

function buildGeocodeQueries(draft: ParsedSpecimenDraft): string[] {
  const queries: string[] = [];
  if (draft.localityEn) {
    queries.push(draft.localityEn);
    const parts = draft.localityEn
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 3) {
      queries.push(parts.slice(parts.length - 3).join(', '));
    }
    if (parts.length > 2) {
      queries.push(parts.slice(parts.length - 2).join(', '));
    }
  }
  if (draft.mineNameEn && draft.countryNameEn) {
    queries.push(`${draft.mineNameEn}, ${draft.countryNameEn}`);
  }
  if (draft.regionName && draft.countryNameJa) {
    queries.push(`${draft.countryNameJa} ${draft.regionName}`);
  }
  return Array.from(new Set(queries.filter((q) => q.length >= 3))).slice(0, 2);
}

async function queryNominatim(query: string): Promise<{ lat: number; lng: number } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'PKMineralWorldMap/1.0 (https://github.com/pk-mineral-world-map)',
        'Accept-Language': 'ja,en',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = Number(data[0].lat);
    const lng = Number(data[0].lon);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  } catch {
    return null;
  }
}

async function downloadThumbnail(
  url: string | undefined,
  shortcode: string
): Promise<{ localUrl?: string; status: 'downloaded' | 'cached' | 'failed' | 'none' }> {
  if (!url) return { status: 'none' };
  if (!shortcode) return { localUrl: url, status: 'none' };

  fs.mkdirSync(THUMB_DIR, { recursive: true });
  const fileName = `${shortcode}.jpg`;
  const filePath = path.join(THUMB_DIR, fileName);
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 0) {
    return { localUrl: `./thumbnails/${fileName}`, status: 'cached' };
  }

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { localUrl: url, status: 'failed' };
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) {
      return { localUrl: url, status: 'failed' };
    }
    fs.writeFileSync(filePath, buf);
    return { localUrl: `./thumbnails/${fileName}`, status: 'downloaded' };
  } catch {
    return { localUrl: url, status: 'failed' };
  }
}

async function runWithConcurrency<T>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<void>
): Promise<void> {
  let nextIndex = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) break;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
}

interface GraphMediaResponse {
  data?: RawInstagramMedia[];
  paging?: { next?: string };
  error?: { message?: string; code?: number };
}

async function main() {
  const args = process.argv.slice(2);
  const downloadThumbnails = args.includes('--download-thumbnails');
  const dryInspect = args.includes('--dry-inspect');
  const skipGeocode = args.includes('--skip-geocode');
  const maxPagesArg = args.find((a) => a.startsWith('--max-pages='));
  const maxPages = maxPagesArg ? Number(maxPagesArg.split('=')[1]) || 30 : 30;

  const { token, userId, apiMode, source } = loadCredentials();
  if (!token) {
    console.error('[エラー] アクセストークンが見つかりません。.env または .env/.env.instagram-PKM を確認してください。');
    process.exit(1);
  }

  const mode: 'instagram_login' | 'facebook_graph' =
    apiMode === 'facebook_graph'
      ? 'facebook_graph'
      : apiMode === 'instagram_login'
        ? 'instagram_login'
        : userId || token.startsWith('EAA')
          ? 'facebook_graph'
          : 'instagram_login';

  console.log(`[認証] 読み込み元: ${source} / 方式: ${mode} / トークン長: ${token.length}`);

  let resolvedUserId = userId;
  if (mode === 'facebook_graph' && !resolvedUserId) {
    console.log('[認証] Facebook Graph API から IGユーザーID を自動検出しています...');
    resolvedUserId = await resolveFacebookIgUserId(token, 'pk_mineral_collection');
    console.log(`[認証] IGユーザーIDを検出しました: ${resolvedUserId}`);
  }

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  let url =
    mode === 'facebook_graph'
      ? `https://graph.facebook.com/v22.0/${encodeURIComponent(resolvedUserId)}/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`
      : `https://graph.instagram.com/v22.0/me/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`;

  const mediaList: RawInstagramMedia[] = [];
  for (let page = 0; page < maxPages && url; page += 1) {
    console.log(`[取得] ページ ${page + 1} を取得中...（累計 ${mediaList.length} 件）`);
    const res = await fetch(url);
    const json = (await res.json()) as GraphMediaResponse;
    if (!res.ok || json.error) {
      const msg = sanitizeErrorText(json.error?.message || `HTTP ${res.status}`);
      throw new Error(`Instagram Graph API エラー: ${msg}`);
    }
    const items = Array.isArray(json.data) ? json.data : [];
    mediaList.push(...items);
    if (items.length === 0) break;
    url = json.paging?.next || '';
  }

  console.log(`[取得完了] 合計 ${mediaList.length} 件の投稿を取得しました`);

  const drafts: ParsedSpecimenDraft[] = [];
  const skippedSamples: Array<{ id: string; timestamp?: string; permalink?: string; preview: string }> = [];

  for (const media of mediaList) {
    const draft = parseInstagramCaption(media);
    if (draft) {
      drafts.push(draft);
    } else {
      const preview = (media.caption || '(キャプションなし)')
        .replace(/\r?\n/g, ' / ')
        .replace(/\s+/g, ' ')
        .slice(0, 140);
      skippedSamples.push({
        id: media.id,
        timestamp: media.timestamp,
        permalink: media.permalink,
        preview,
      });
    }
  }

  const dictHitMines = new Set<string>();
  const unknownMinesMap = new Map<string, ParsedSpecimenDraft>();
  const cache = loadGeocodeCache();
  const cachedMines = new Set<string>();

  for (const draft of drafts) {
    if (draft.knownLat !== undefined && draft.knownLng !== undefined) {
      dictHitMines.add(draft.mineKey);
    } else if (cache[draft.mineKey]) {
      cachedMines.add(draft.mineKey);
    } else if (!unknownMinesMap.has(draft.mineKey)) {
      unknownMinesMap.set(draft.mineKey, draft);
    }
  }

  console.log(
    `[解析サマリ] 解析成功: ${drafts.length}件 / スキップ: ${skippedSamples.length}件 / ` +
      `辞書一致鉱山: ${dictHitMines.size}件 / キャッシュ済鉱山: ${cachedMines.size}件 / 未知鉱山: ${unknownMinesMap.size}件`
  );

  if (dryInspect) {
    const countryCounts = new Map<string, number>();
    for (const d of drafts) {
      countryCounts.set(d.countryNameJa, (countryCounts.get(d.countryNameJa) ?? 0) + 1);
    }
    const topCountries = Array.from(countryCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([c, n]) => `${c}:${n}`)
      .join(', ');
    console.log(`[国別上位] ${topCountries}`);

    const unknownList = Array.from(unknownMinesMap.values()).slice(0, 25);
    if (unknownList.length > 0) {
      console.log('[未知鉱山サンプル（上位25件）]');
      for (const u of unknownList) {
        console.log(`  - [${u.countryCode}] ${u.mineKey} | ${u.mineNameJa} | ${u.localityEn}`);
      }
    }

    if (skippedSamples.length > 0) {
      console.log(`[スキップ投稿サンプル（最大20件 / 全${skippedSamples.length}件）]`);
      const step = Math.max(1, Math.floor(skippedSamples.length / 20));
      let shown = 0;
      for (let i = 0; i < skippedSamples.length && shown < 20; i += step) {
        const s = skippedSamples[i];
        console.log(`  - ${s.timestamp?.slice(0, 10) || '????'} ${s.preview}`);
        shown += 1;
      }
    }

    return;
  }

  // ジオコーディング
  const mineCoords = new Map<
    string,
    { lat: number; lng: number; source: SpecimenRecord['geocodeSource'] }
  >();

  for (const draft of drafts) {
    if (draft.knownLat !== undefined && draft.knownLng !== undefined) {
      mineCoords.set(draft.mineKey, { lat: draft.knownLat, lng: draft.knownLng, source: 'dictionary' });
    } else if (cache[draft.mineKey]) {
      mineCoords.set(draft.mineKey, {
        lat: cache[draft.mineKey].lat,
        lng: cache[draft.mineKey].lng,
        source: cache[draft.mineKey].source === 'nominatim' ? 'cache' : 'country_fallback',
      });
    }
  }

  const unknownEntries = Array.from(unknownMinesMap.entries());
  if (!skipGeocode && unknownEntries.length > 0) {
    console.log(`[座標特定] 未知の ${unknownEntries.length} 鉱山を OpenStreetMap Nominatim で検索します...`);
    let resolvedCount = 0;
    let fallbackCount = 0;

    for (let i = 0; i < unknownEntries.length; i += 1) {
      const [mineKey, draft] = unknownEntries[i];
      const queries = buildGeocodeQueries(draft);
      let found: { lat: number; lng: number } | null = null;

      for (const q of queries) {
        const hit = await queryNominatim(q);
        await sleep(1100);
        if (hit) {
          found = hit;
          break;
        }
      }

      if (found) {
        resolvedCount += 1;
        cache[mineKey] = { ...found, source: 'nominatim', cachedAt: new Date().toISOString() };
        mineCoords.set(mineKey, { ...found, source: 'nominatim' });
      } else {
        fallbackCount += 1;
        cache[mineKey] = {
          lat: draft.countryCenterLat,
          lng: draft.countryCenterLng,
          source: 'country_fallback',
          cachedAt: new Date().toISOString(),
        };
        mineCoords.set(mineKey, {
          lat: draft.countryCenterLat,
          lng: draft.countryCenterLng,
          source: 'country_fallback',
        });
      }

      if ((i + 1) % 10 === 0 || i + 1 === unknownEntries.length) {
        saveGeocodeCache(cache);
        console.log(
          `[座標特定] 進捗 ${i + 1}/${unknownEntries.length}（特定: ${resolvedCount} / 国代表点: ${fallbackCount}）`
        );
      }
    }
  }

  // レコード構築
  const specimens: SpecimenRecord[] = drafts.map((draft) => {
    const coord = mineCoords.get(draft.mineKey) ?? {
      lat: draft.countryCenterLat,
      lng: draft.countryCenterLng,
      source: 'country_fallback' as const,
    };
    return draftToSpecimenRecord(draft, coord);
  });

  // サムネイルローカル保存
  if (downloadThumbnails) {
    console.log(`[サムネイル] ${specimens.length} 件のサムネイルを並列ダウンロード中...`);
    let downloaded = 0;
    let cached = 0;
    let failed = 0;

    await runWithConcurrency(specimens, 6, async (specimen) => {
      const result = await downloadThumbnail(specimen.thumbnailUrl, specimen.shortcode);
      if (result.localUrl) specimen.thumbnailUrl = result.localUrl;
      if (result.status === 'downloaded') downloaded += 1;
      else if (result.status === 'cached') cached += 1;
      else if (result.status === 'failed') failed += 1;

      const done = downloaded + cached + failed;
      if (done > 0 && done % 100 === 0) {
        console.log(`[サムネイル] 進捗 ${done}/${specimens.length}（新規: ${downloaded}, 既存: ${cached}, 失敗: ${failed}）`);
      }
    });

    console.log(`[サムネイル完了] 新規: ${downloaded} / 既存: ${cached} / 失敗: ${failed}`);
  }

  specimens.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const countriesSet = new Set(specimens.map((s) => s.countryCode));
  const minesSet = new Set(specimens.map((s) => s.mineKey));

  const dataset: MineralDataset = {
    account: 'pk_mineral_collection',
    lastSyncedAt: new Date().toISOString(),
    totalFetchedPosts: mediaList.length,
    skippedPosts: skippedSamples.length,
    syncSource: 'cli',
    specimens,
  };

  fs.mkdirSync(path.dirname(OUTPUT_JSON), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(dataset, null, 2), 'utf8');
  console.log(
    `[完了] ${OUTPUT_JSON} を出力しました（標本: ${specimens.length}件 / 国: ${countriesSet.size}ヶ国 / 鉱山: ${minesSet.size}ヶ所 / スキップ: ${skippedSamples.length}件）`
  );
}

main().catch((err) => {
  const msg = err instanceof Error ? sanitizeErrorText(err.message) : String(err);
  console.error(`[同期エラー] ${msg}`);
  process.exit(1);
});
