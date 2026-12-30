import { getCountryByCode } from '../data/countries';
import type { CountryGroup, MineGroup, SpecimenRecord } from '../types/mineral';
import { getSpecimenKey, LAST_IMPORT_FILTER_VALUE } from './importDiff';

export interface MineralTypeOption {
  name: string;
  count: number;
}

export function filterSpecimens(
  specimens: SpecimenRecord[],
  mineralFilter: string,
  lastImportKeys?: Set<string>
): SpecimenRecord[] {
  const trimmed = mineralFilter.trim();
  if (!trimmed) return specimens;
  if (trimmed === LAST_IMPORT_FILTER_VALUE) {
    if (!lastImportKeys || lastImportKeys.size === 0) return [];
    return specimens.filter((s) => lastImportKeys.has(getSpecimenKey(s)));
  }
  return specimens.filter((s) => s.mineralTypes.includes(trimmed));
}

export function getAvailableMineralTypes(specimens: SpecimenRecord[]): MineralTypeOption[] {
  const counts = new Map<string, number>();
  for (const s of specimens) {
    const uniqueTypes = new Set(s.mineralTypes);
    for (const typeName of uniqueTypes) {
      counts.set(typeName, (counts.get(typeName) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));
}

export function spreadOverlappingMines(mines: MineGroup[]): MineGroup[] {
  const result = mines.map((m) => ({
    ...m,
    displayLat: m.lat,
    displayLng: m.lng,
  }));

  const visited = new Set<number>();
  const threshold = 0.02; // 約2km以内なら視覚的重複として螺旋オフセット

  for (let i = 0; i < result.length; i++) {
    if (visited.has(i)) continue;
    const clusterIndices = [i];
    visited.add(i);

    for (let j = i + 1; j < result.length; j++) {
      if (visited.has(j)) continue;
      const dLat = Math.abs(result[i].lat - result[j].lat);
      const dLng = Math.abs(result[i].lng - result[j].lng);
      if (dLat < threshold && dLng < threshold) {
        clusterIndices.push(j);
        visited.add(j);
      }
    }

    if (clusterIndices.length > 1) {
      const radius = 0.08;
      clusterIndices.forEach((idx, k) => {
        if (k === 0) return;
        const angle = ((k - 1) / (clusterIndices.length - 1)) * Math.PI * 2;
        result[idx].displayLat = result[idx].lat + Math.sin(angle) * radius;
        result[idx].displayLng = result[idx].lng + Math.cos(angle) * radius;
      });
    }
  }

  return result;
}

function buildCountryBounds(
  countryCode: string,
  mines: MineGroup[]
): [[number, number], [number, number]] {
  const master = getCountryByCode(countryCode);

  if (mines.length === 0 && master) {
    return master.bounds;
  }

  let minLat = Math.min(...mines.map((m) => m.displayLat));
  let maxLat = Math.max(...mines.map((m) => m.displayLat));
  let minLng = Math.min(...mines.map((m) => m.displayLng));
  let maxLng = Math.max(...mines.map((m) => m.displayLng));

  // 単一鉱山や狭い範囲のときに世界全体にならないよう適切な余白を設定
  if (maxLat - minLat < 2.2) {
    const pad = 2.6;
    minLat -= pad;
    maxLat += pad;
  }
  if (maxLng - minLng < 2.2) {
    const pad = 3.2;
    minLng -= pad;
    maxLng += pad;
  }

  // 国マスタの境界が極端に広くない場合は少しブレンドして「その国全体」を感じられるズームにする
  if (master && mines.length === 1) {
    const spanLat = master.bounds[1][0] - master.bounds[0][0];
    const spanLng = master.bounds[1][1] - master.bounds[0][1];
    if (spanLat <= 28 && spanLng <= 42) {
      return master.bounds;
    }
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
}

export function aggregateByCountry(specimens: SpecimenRecord[]): CountryGroup[] {
  const byCountry = new Map<string, SpecimenRecord[]>();

  for (const s of specimens) {
    const list = byCountry.get(s.countryCode) ?? [];
    list.push(s);
    byCountry.set(s.countryCode, list);
  }

  const groups: CountryGroup[] = [];

  for (const [countryCode, list] of byCountry.entries()) {
    const master = getCountryByCode(countryCode);
    const byMine = new Map<string, SpecimenRecord[]>();
    for (const item of list) {
      const mList = byMine.get(item.mineKey) ?? [];
      mList.push(item);
      byMine.set(item.mineKey, mList);
    }

    const rawMines: MineGroup[] = Array.from(byMine.entries())
      .map(([mineKey, mList]) => {
        const sorted = [...mList].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        const head = sorted[0];
        return {
          mineKey,
          mineNameJa: head.mineNameJa,
          mineNameEn: head.mineNameEn,
          countryCode,
          countryNameJa: head.countryNameJa,
          countryNameEn: head.countryNameEn,
          regionName: head.regionName,
          lat: head.lat,
          lng: head.lng,
          displayLat: head.lat,
          displayLng: head.lng,
          count: sorted.length,
          specimens: sorted,
        };
      })
      .sort((a, b) => b.count - a.count || a.mineNameJa.localeCompare(b.mineNameJa, 'ja'));

    const mines = spreadOverlappingMines(rawMines);
    const avgLat = mines.reduce((sum, m) => sum + m.lat * m.count, 0) / list.length;
    const avgLng = mines.reduce((sum, m) => sum + m.lng * m.count, 0) / list.length;

    groups.push({
      countryCode,
      countryNameJa: master?.nameJa ?? list[0].countryNameJa,
      countryNameEn: master?.nameEn ?? list[0].countryNameEn,
      lat: Number.isFinite(avgLat) ? avgLat : (master?.center[0] ?? 0),
      lng: Number.isFinite(avgLng) ? avgLng : (master?.center[1] ?? 0),
      bounds: buildCountryBounds(countryCode, mines),
      count: list.length,
      mineCount: mines.length,
      mines,
    });
  }

  return groups.sort((a, b) => b.count - a.count || a.countryNameJa.localeCompare(b.countryNameJa, 'ja'));
}

export function getAllMines(specimens: SpecimenRecord[]): MineGroup[] {
  const countries = aggregateByCountry(specimens);
  return countries
    .flatMap((c) => c.mines)
    .sort((a, b) => b.count - a.count || a.countryNameJa.localeCompare(b.countryNameJa, 'ja'));
}

export function computeCountryMarkerDiameter(count: number, maxCount: number): number {
  const minDiameter = 26;
  const maxDiameter = 62;
  if (count <= 1) return minDiameter;
  // 件数が少ない初期状態でも不自然に巨大化しないよう対数スケールを上限付きで適用
  const effectiveMax = Math.max(maxCount, 12);
  const ratio = Math.min(1, Math.log2(count) / Math.log2(effectiveMax));
  return Math.round(minDiameter + 4 + ratio * (maxDiameter - minDiameter - 4));
}
