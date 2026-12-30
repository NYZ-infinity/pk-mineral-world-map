import type { VercelRequest, VercelResponse } from '@vercel/node';
import { draftToSpecimenRecord, parseInstagramCaption } from '../src/lib/captionParser';
import { resolveFacebookIgUserId } from '../src/lib/graphAuth';
import type { MineralDataset, RawInstagramMedia, SpecimenRecord } from '../src/types/mineral';

interface GraphResponse {
  data?: RawInstagramMedia[];
  paging?: { next?: string };
  error?: { message?: string };
}

function getEnv(name: string): string {
  return (process.env[name] || '').trim();
}

function resolveMode(token: string, userId: string, configuredMode: string): 'instagram_login' | 'facebook_graph' {
  if (configuredMode === 'facebook_graph') return 'facebook_graph';
  if (configuredMode === 'instagram_login') return 'instagram_login';
  if (userId) return 'facebook_graph';
  if (token.startsWith('EAA')) return 'facebook_graph';
  if (token.startsWith('IG')) return 'instagram_login';
  return 'instagram_login';
}

async function fetchAllMedia(
  mode: 'instagram_login' | 'facebook_graph',
  token: string,
  userId: string,
  maxPages: number
): Promise<RawInstagramMedia[]> {
  const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
  let url =
    mode === 'facebook_graph'
      ? `https://graph.facebook.com/v22.0/${encodeURIComponent(userId)}/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`
      : `https://graph.instagram.com/v22.0/me/media?fields=${fields}&limit=100&access_token=${encodeURIComponent(token)}`;

  const items: RawInstagramMedia[] = [];
  for (let page = 0; page < maxPages && url; page += 1) {
    const res = await fetch(url);
    const json = (await res.json()) as GraphResponse;
    if (!res.ok || json.error) {
      throw new Error(json.error?.message || `Instagram Graph API HTTP ${res.status}`);
    }
    if (Array.isArray(json.data)) {
      items.push(...json.data);
    }
    url = json.paging?.next || '';
  }
  return items;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const token = getEnv('INSTAGRAM_ACCESS_TOKEN');
  const userId = getEnv('INSTAGRAM_USER_ID');
  const configuredMode = getEnv('INSTAGRAM_API_MODE');

  if (!token) {
    res.status(503).json({
      error: 'サーバー環境変数 INSTAGRAM_ACCESS_TOKEN が未設定です。ブラウザの設定画面からトークンを入力するか、Vercelの環境変数を設定してください。',
    });
    return;
  }

  const fullSync = Boolean(req.body && typeof req.body === 'object' && 'fullSync' in req.body && req.body.fullSync);
  const mode = resolveMode(token, userId, configuredMode);

  try {
    const resolvedUserId =
      mode === 'facebook_graph' ? userId || (await resolveFacebookIgUserId(token)) : userId;
    const mediaList = await fetchAllMedia(mode, token, resolvedUserId, fullSync ? 20 : 5);
    const specimens: SpecimenRecord[] = [];
    let skipped = 0;

    for (const media of mediaList) {
      const draft = parseInstagramCaption(media);
      if (!draft) {
        skipped += 1;
        continue;
      }
      const hasKnown = draft.knownLat !== undefined && draft.knownLng !== undefined;
      specimens.push(
        draftToSpecimenRecord(draft, {
          lat: hasKnown ? draft.knownLat! : draft.countryCenterLat,
          lng: hasKnown ? draft.knownLng! : draft.countryCenterLng,
          source: hasKnown ? 'dictionary' : 'country_fallback',
        })
      );
    }

    specimens.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    const dataset: MineralDataset = {
      account: 'pk_mineral_collection',
      lastSyncedAt: new Date().toISOString(),
      totalFetchedPosts: mediaList.length,
      skippedPosts: skipped,
      syncSource: 'vercel_api',
      specimens,
    };

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(dataset);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Instagram同期中にエラーが発生しました。';
    res.status(500).json({ error: message });
  }
}
