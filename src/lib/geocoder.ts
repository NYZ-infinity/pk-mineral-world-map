import type { SpecimenRecord } from '../types/mineral';
import { draftToSpecimenRecord, type ParsedSpecimenDraft } from './captionParser';

const GEOCODE_CACHE_KEY = 'pk_mineral_geocode_cache_v1';

interface CacheEntry {
  lat: number;
  lng: number;
  source: 'nominatim' | 'country_fallback';
  cachedAt: string;
}

type GeocodeCache = Record<string, CacheEntry>;

function readCache(): GeocodeCache {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as GeocodeCache;
  } catch {
    return {};
  }
}

function writeCache(cache: GeocodeCache): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ストレージ容量上限時は無視
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildQueries(draft: ParsedSpecimenDraft): string[] {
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
  return Array.from(new Set(queries.filter((q) => q.length >= 3)));
}

async function queryNominatim(query: string): Promise<{ lat: number; lng: number } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'ja,en',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = Number(data[0].lat);
    const lng = Number(data[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  } catch {
    return null;
  }
}

export async function geocodeDrafts(
  drafts: ParsedSpecimenDraft[],
  options?: {
    useNetwork?: boolean;
    onProgress?: (current: number, total: number, label: string) => void;
    knownExistingCoords?: Map<string, { lat: number; lng: number; source: SpecimenRecord['geocodeSource'] }>;
  }
): Promise<SpecimenRecord[]> {
  const useNetwork = options?.useNetwork ?? true;
  const cache = readCache();
  const mineCoords = new Map<string, { lat: number; lng: number; source: SpecimenRecord['geocodeSource'] }>();

  // 既存座標があれば再利用
  if (options?.knownExistingCoords) {
    for (const [k, v] of options.knownExistingCoords.entries()) {
      mineCoords.set(k, v);
    }
  }

  // 解決が必要なユニーク鉱山一覧
  const pendingMines = new Map<string, ParsedSpecimenDraft>();
  for (const draft of drafts) {
    if (mineCoords.has(draft.mineKey)) continue;
    if (draft.knownLat !== undefined && draft.knownLng !== undefined) {
      mineCoords.set(draft.mineKey, {
        lat: draft.knownLat,
        lng: draft.knownLng,
        source: 'dictionary',
      });
      continue;
    }
    const cached = cache[draft.mineKey];
    if (cached) {
      mineCoords.set(draft.mineKey, {
        lat: cached.lat,
        lng: cached.lng,
        source: 'cache',
      });
      continue;
    }
    if (!pendingMines.has(draft.mineKey)) {
      pendingMines.set(draft.mineKey, draft);
    }
  }

  const pendingList = Array.from(pendingMines.entries());
  let cacheUpdated = false;

  for (let i = 0; i < pendingList.length; i++) {
    const [mineKey, sampleDraft] = pendingList[i];
    options?.onProgress?.(i + 1, pendingList.length, sampleDraft.mineNameJa);

    let resolved: { lat: number; lng: number; source: 'nominatim' | 'country_fallback' } | null = null;

    if (useNetwork) {
      const queries = buildQueries(sampleDraft);
      for (const query of queries) {
        const hit = await queryNominatim(query);
        await sleep(1100);
        if (hit) {
          resolved = { ...hit, source: 'nominatim' };
          break;
        }
      }
    }

    if (!resolved) {
      resolved = {
        lat: sampleDraft.countryCenterLat,
        lng: sampleDraft.countryCenterLng,
        source: 'country_fallback',
      };
    }

    mineCoords.set(mineKey, resolved);
    cache[mineKey] = {
      lat: resolved.lat,
      lng: resolved.lng,
      source: resolved.source,
      cachedAt: new Date().toISOString(),
    };
    cacheUpdated = true;
  }

  if (cacheUpdated) {
    writeCache(cache);
  }

  return drafts.map((draft) => {
    const coord = mineCoords.get(draft.mineKey) ?? {
      lat: draft.countryCenterLat,
      lng: draft.countryCenterLng,
      source: 'country_fallback' as const,
    };
    return draftToSpecimenRecord(draft, coord);
  });
}
