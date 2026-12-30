import type { MineralDataset, SpecimenRecord } from '../types/mineral';

export const LAST_IMPORT_FILTER_VALUE = '__LAST_IMPORT__';
export const LAST_IMPORT_KEYS_STORAGE_KEY = 'pk_mineral_last_import_ids_v1';
export const LAST_IMPORT_META_STORAGE_KEY = 'pk_mineral_last_import_meta_v1';

export interface LastImportMeta {
  importedAt: string;
  addedCount: number;
  totalFetched: number;
  skippedCount: number;
  source: 'graph_api' | 'vercel_api' | 'import' | 'manual';
}

export interface DatasetDiff {
  addedSpecimens: SpecimenRecord[];
  updatedCount: number;
  removedCount: number;
  hasChanges: boolean;
}

export function getSpecimenKey(specimen: Pick<SpecimenRecord, 'id' | 'shortcode'>): string {
  return (specimen.shortcode || specimen.id || '').trim();
}

function specimenFingerprint(s: SpecimenRecord): string {
  return JSON.stringify([
    s.mineralNameJa,
    s.mineralNameEn,
    s.mineralTypes,
    s.countryCode,
    s.mineKey,
    s.mineNameJa,
    s.lat,
    s.lng,
    s.sizeText || '',
    s.priceText || '',
    s.thumbnailUrl || '',
    s.permalink,
  ]);
}

export function diffDatasets(published: MineralDataset, draft: MineralDataset): DatasetDiff {
  const pubMap = new Map<string, SpecimenRecord>();
  for (const s of published.specimens) {
    pubMap.set(getSpecimenKey(s), s);
  }

  const draftKeys = new Set<string>();
  const addedSpecimens: SpecimenRecord[] = [];
  let updatedCount = 0;

  for (const s of draft.specimens) {
    const key = getSpecimenKey(s);
    draftKeys.add(key);
    const existing = pubMap.get(key);
    if (!existing) {
      addedSpecimens.push(s);
    } else if (specimenFingerprint(existing) !== specimenFingerprint(s)) {
      updatedCount += 1;
    }
  }

  let removedCount = 0;
  for (const key of pubMap.keys()) {
    if (!draftKeys.has(key)) {
      removedCount += 1;
    }
  }

  return {
    addedSpecimens,
    updatedCount,
    removedCount,
    hasChanges: addedSpecimens.length > 0 || updatedCount > 0 || removedCount > 0,
  };
}

export function loadLastImportKeys(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LAST_IMPORT_KEYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function loadLastImportMeta(): LastImportMeta | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_IMPORT_META_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastImportMeta;
  } catch {
    return null;
  }
}

export function saveLastImportState(keys: string[], meta: LastImportMeta): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(LAST_IMPORT_KEYS_STORAGE_KEY, JSON.stringify(Array.from(new Set(keys))));
    localStorage.setItem(LAST_IMPORT_META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ストレージ上限時は無視
  }
}

export function clearLastImportState(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(LAST_IMPORT_KEYS_STORAGE_KEY);
  localStorage.removeItem(LAST_IMPORT_META_STORAGE_KEY);
}
