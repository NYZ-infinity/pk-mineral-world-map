import type {
  MineralDataset,
  RawInstagramMedia,
  SpecimenRecord,
  SyncProgress,
  SyncSettings,
} from '../types/mineral';
import { parseInstagramCaption, type ParsedSpecimenDraft } from './captionParser';
import { geocodeDrafts } from './geocoder';
import { resolveFacebookIgUserId } from './graphAuth';

export const DATASET_STORAGE_KEY = 'pk_mineral_admin_draft_v1';
export const SETTINGS_STORAGE_KEY = 'pk_mineral_sync_settings_v1';

export const DEFAULT_SYNC_SETTINGS: SyncSettings = {
  apiMode: 'auto',
  accessToken: '',
  igUserId: '',
  fullSync: false,
  githubOwner: 'NYZ-infinity',
  githubRepo: 'pk-mineral-world-map',
  githubBranch: 'main',
  githubToken: '',
};

export function loadSavedSettings(): SyncSettings {
  if (typeof localStorage === 'undefined') return DEFAULT_SYNC_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SYNC_SETTINGS;
    return { ...DEFAULT_SYNC_SETTINGS, ...(JSON.parse(raw) as Partial<SyncSettings>) };
  } catch {
    return DEFAULT_SYNC_SETTINGS;
  }
}

export function saveSettings(settings: SyncSettings): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ストレージ容量上限時は無視
  }
}

export function loadSavedDataset(): MineralDataset | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem(DATASET_STORAGE_KEY) ||
      localStorage.getItem('pk_mineral_dataset_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MineralDataset;
    if (!parsed || !Array.isArray(parsed.specimens)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDataset(dataset: MineralDataset): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // ストレージ容量上限時は無視
  }
}

export function clearSavedDataset(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(DATASET_STORAGE_KEY);
  localStorage.removeItem('pk_mineral_dataset_v1');
}

export async function loadSeedDataset(): Promise<MineralDataset> {
  const res = await fetch('./data/minerals.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`初期データの読み込みに失敗しました (HTTP ${res.status})`);
  }
  return (await res.json()) as MineralDataset;
}

function resolveGraphEndpoint(settings: SyncSettings): 'instagram_login' | 'facebook_graph' | 'vercel' {
  if (settings.apiMode === 'vercel') return 'vercel';
  if (settings.apiMode === 'instagram_login') return 'instagram_login';
  if (settings.apiMode === 'facebook_graph') return 'facebook_graph';

  const token = settings.accessToken.trim();
  if (!token) return 'vercel';
  if (settings.igUserId.trim()) return 'facebook_graph';
  if (token.startsWith('EAA')) return 'facebook_graph';
  if (token.startsWith('IG')) return 'instagram_login';
  return 'instagram_login';
}

interface GraphMediaResponse {
  data?: RawInstagramMedia[];
  paging?: { next?: string };
  error?: { message?: string; code?: number };
}

async function fetchMediaFromGraphApi(
  mode: 'instagram_login' | 'facebook_graph',
  settings: SyncSettings,
  knownIds: Set<string>,
  onProgress?: (progress: SyncProgress) => void
): Promise<RawInstagramMedia[]> {
  const token = settings.accessToken.trim();
  if (!token) {
    throw new Error('Instagramアクセストークンが設定されていません。設定画面から入力してください。');
  }

  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  let url = '';
  if (mode === 'facebook_graph') {
    let userId = settings.igUserId.trim();
    if (!userId) {
      onProgress?.({
        phase: 'fetching',
        message: 'トークンからInstagramアカウントIDを自動検出しています...',
      });
      userId = await resolveFacebookIgUserId(token);
    }
    url = `https://graph.facebook.com/v22.0/${encodeURIComponent(userId)}/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`;
  } else {
    url = `https://graph.instagram.com/v22.0/me/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`;
  }

  const collected: RawInstagramMedia[] = [];
  let pageCount = 0;

  while (url && pageCount < 30) {
    pageCount += 1;
    onProgress?.({
      phase: 'fetching',
      message: `Instagram投稿を取得中...（${collected.length}件取得済み）`,
      current: collected.length,
    });

    const res = await fetch(url);
    const json = (await res.json()) as GraphMediaResponse;
    if (!res.ok || json.error) {
      throw new Error(json.error?.message || `Instagram API エラー (HTTP ${res.status})`);
    }

    const items = Array.isArray(json.data) ? json.data : [];
    if (items.length === 0) break;

    collected.push(...items);

    // 差分取込モード: このページの末尾まで確認し、既知IDが半数以上含まれたら古いページ取得を終了
    if (!settings.fullSync && knownIds.size > 0) {
      const hitCount = items.filter((item) => knownIds.has(item.id)).length;
      if (hitCount >= Math.min(5, items.length)) {
        break;
      }
    }

    url = json.paging?.next ?? '';
  }

  return collected;
}

export async function syncInstagramData(
  settings: SyncSettings,
  existingDataset: MineralDataset,
  onProgress?: (progress: SyncProgress) => void
): Promise<MineralDataset> {
  const endpoint = resolveGraphEndpoint(settings);

  // Vercel Serverless Function (/api/sync) 経由の同期
  if (endpoint === 'vercel') {
    onProgress?.({
      phase: 'fetching',
      message: 'サーバーAPI（/api/sync）経由で最新投稿を確認しています...',
    });

    const res = await fetch('./api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullSync: settings.fullSync }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      let message = '';
      try {
        const parsed = JSON.parse(text) as { error?: string };
        message = parsed.error || '';
      } catch {
        message = '';
      }
      if (res.status === 404 || res.status === 405) {
        throw new Error('NO_TOKEN_CONFIGURED');
      }
      throw new Error(message || 'NO_TOKEN_CONFIGURED');
    }

    const serverDataset = (await res.json()) as MineralDataset;
    if (!serverDataset || !Array.isArray(serverDataset.specimens)) {
      throw new Error('サーバーAPIから不正なレスポンスが返されました。');
    }
    const merged: MineralDataset = {
      ...serverDataset,
      lastSyncedAt: serverDataset.lastSyncedAt || new Date().toISOString(),
      syncSource: 'vercel_api',
    };
    saveDataset(merged);
    onProgress?.({
      phase: 'done',
      message: `最新データを取り込みました（${merged.specimens.length}件）`,
      current: merged.specimens.length,
      total: merged.specimens.length,
    });
    return merged;
  }

  // ブラウザからInstagram Graph APIを直接呼び出す同期
  const knownIds = new Set(
    existingDataset.specimens.filter((s) => !s.isCatalogSeed).map((s) => s.id)
  );
  const mediaList = await fetchMediaFromGraphApi(endpoint, settings, knownIds, onProgress);

  onProgress?.({
    phase: 'parsing',
    message: `${mediaList.length}件の投稿から鉱物・産地情報を解析中...`,
    current: 0,
    total: mediaList.length,
  });

  const drafts: ParsedSpecimenDraft[] = [];
  let skipped = 0;

  for (const media of mediaList) {
    const draft = parseInstagramCaption(media);
    if (draft) {
      drafts.push(draft);
    } else {
      skipped += 1;
    }
  }

  const existingCoords = new Map<
    string,
    { lat: number; lng: number; source: SpecimenRecord['geocodeSource'] }
  >();
  for (const s of existingDataset.specimens) {
    if (s.geocodeSource !== 'country_fallback') {
      existingCoords.set(s.mineKey, { lat: s.lat, lng: s.lng, source: s.geocodeSource });
    }
  }

  const geocoded = await geocodeDrafts(drafts, {
    useNetwork: true,
    knownExistingCoords: existingCoords,
    onProgress: (current, total, label) => {
      onProgress?.({
        phase: 'geocoding',
        message: `産地の座標を特定中（${current}/${total}）: ${label}`,
        current,
        total,
      });
    },
  });

  // 全件同期時は実データで置き換え、差分同期時は既存非シード標本と統合
  const mergedMap = new Map<string, SpecimenRecord>();
  if (!settings.fullSync) {
    for (const s of existingDataset.specimens) {
      if (!s.isCatalogSeed) {
        mergedMap.set(s.shortcode || s.id, s);
      }
    }
  }
  for (const s of geocoded) {
    mergedMap.set(s.shortcode || s.id, s);
  }

  const mergedSpecimens = Array.from(mergedMap.values()).sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );

  const dataset: MineralDataset = {
    account: 'pk_mineral_collection',
    lastSyncedAt: new Date().toISOString(),
    totalFetchedPosts: mediaList.length,
    skippedPosts: skipped,
    syncSource: 'graph_api',
    specimens: mergedSpecimens,
  };

  saveDataset(dataset);
  onProgress?.({
    phase: 'done',
    message: `取り込み完了: ${geocoded.length}件解析（合計${mergedSpecimens.length}件）`,
    current: mergedSpecimens.length,
    total: mergedSpecimens.length,
  });

  return dataset;
}

export function exportDatasetAsJson(dataset: MineralDataset): void {
  const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `minerals-${dateStamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importDatasetFromFile(file: File): Promise<MineralDataset> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<MineralDataset>;
  if (!parsed || !Array.isArray(parsed.specimens)) {
    throw new Error('JSON形式が不正です（specimens配列が見つかりません）。');
  }
  const dataset: MineralDataset = {
    account: parsed.account || 'pk_mineral_collection',
    lastSyncedAt: parsed.lastSyncedAt || new Date().toISOString(),
    totalFetchedPosts: parsed.totalFetchedPosts ?? parsed.specimens.length,
    skippedPosts: parsed.skippedPosts ?? 0,
    syncSource: 'import',
    specimens: parsed.specimens as SpecimenRecord[],
  };
  saveDataset(dataset);
  return dataset;
}
