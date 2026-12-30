import type { MineralDataset } from '../types/mineral';

export type AssetBasePrefix = './' | '../';

export function resolveAssetUrl(url: string | undefined, basePrefix: AssetBasePrefix): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('./')) {
    return `${basePrefix}${trimmed.slice(2)}`;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  return `${basePrefix}${trimmed}`;
}

export async function loadPublishedDataset(basePrefix: AssetBasePrefix): Promise<MineralDataset> {
  const res = await fetch(`${basePrefix}data/minerals.json`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`公開データの読み込みに失敗しました (HTTP ${res.status})`);
  }
  return (await res.json()) as MineralDataset;
}
