import { describe, expect, it } from 'vitest';
import type { SpecimenRecord } from '../../types/mineral';
import {
  aggregateByCountry,
  computeCountryMarkerDiameter,
  filterSpecimens,
  spreadOverlappingMines,
} from '../aggregator';
import { getInstagramLinkBehavior, normalizeInstagramUrl } from '../instagramLink';

function makeSpecimen(overrides: Partial<SpecimenRecord>): SpecimenRecord {
  return {
    id: overrides.id ?? 'id-1',
    shortcode: overrides.shortcode ?? 'ABC123',
    permalink: overrides.permalink ?? 'https://www.instagram.com/reel/ABC123/',
    caption: '',
    timestamp: overrides.timestamp ?? '2026-12-01T00:00:00.000Z',
    mineralNameJa: overrides.mineralNameJa ?? 'フローライト',
    mineralNameEn: overrides.mineralNameEn ?? 'Fluorite',
    mineralTypes: overrides.mineralTypes ?? ['フローライト（蛍石）'],
    localityJa: '',
    localityEn: '',
    countryCode: overrides.countryCode ?? 'GB',
    countryNameJa: overrides.countryNameJa ?? 'イギリス',
    countryNameEn: overrides.countryNameEn ?? 'UK',
    regionName: '',
    mineKey: overrides.mineKey ?? 'gb:lady_annabella_mine',
    mineNameJa: overrides.mineNameJa ?? 'レディ・アナベラ鉱山',
    mineNameEn: overrides.mineNameEn ?? 'Lady Annabella Mine',
    lat: overrides.lat ?? 54.7422,
    lng: overrides.lng ?? -2.0789,
    geocodeSource: 'dictionary',
  };
}

describe('aggregator', () => {
  it('鉱物種で絞り込み・解除ができる', () => {
    const list = [
      makeSpecimen({ id: '1', mineralTypes: ['フローライト（蛍石）'] }),
      makeSpecimen({ id: '2', mineralTypes: ['クォーツ（水晶）'] }),
      makeSpecimen({ id: '3', mineralTypes: ['フローライト（蛍石）', 'クォーツ（水晶）'] }),
    ];

    expect(filterSpecimens(list, 'フローライト（蛍石）')).toHaveLength(2);
    expect(filterSpecimens(list, '')).toHaveLength(3);
  });

  it('国別に集約し、鉱物数に応じて●直径が大きくなる', () => {
    const list = [
      makeSpecimen({ id: '1', countryCode: 'GB', mineKey: 'gb:a' }),
      makeSpecimen({ id: '2', countryCode: 'GB', mineKey: 'gb:a' }),
      makeSpecimen({ id: '3', countryCode: 'GB', mineKey: 'gb:b', lat: 54.72, lng: -2.0 }),
      makeSpecimen({ id: '4', countryCode: 'JP', countryNameJa: '日本', countryNameEn: 'Japan', mineKey: 'jp:osarizawa_mine', lat: 40.18, lng: 140.75 }),
    ];

    const countries = aggregateByCountry(list);
    expect(countries).toHaveLength(2);
    expect(countries[0].countryCode).toBe('GB');
    expect(countries[0].count).toBe(3);
    expect(countries[0].mineCount).toBe(2);

    const large = computeCountryMarkerDiameter(countries[0].count, 3);
    const small = computeCountryMarkerDiameter(countries[1].count, 3);
    expect(large).toBeGreaterThan(small);
  });

  it('同一座標に重なる別鉱山へオフセットを付与する', () => {
    const countries = aggregateByCountry([
      makeSpecimen({ id: '1', mineKey: 'gb:m1', lat: 54.74, lng: -2.08 }),
      makeSpecimen({ id: '2', mineKey: 'gb:m2', lat: 54.74, lng: -2.08 }),
    ]);
    const mines = spreadOverlappingMines(countries[0].mines);
    expect(mines[0].displayLat === mines[1].displayLat && mines[0].displayLng === mines[1].displayLng).toBe(false);
  });
});

describe('instagramLink', () => {
  it('アカウント付きリールURLを正規化する', () => {
    const parsed = normalizeInstagramUrl('https://www.instagram.com/pk_mineral_collection/reel/Dhh_3WMigVR/');
    expect(parsed.shortcode).toBe('Dhh_3WMigVR');
    expect(parsed.mediaKind).toBe('reel');
    expect(parsed.canonicalUrl).toBe('https://www.instagram.com/reel/Dhh_3WMigVR/');
  });

  it('Android / iOS / PC で適切な遷移方式を返す', () => {
    const url = 'https://www.instagram.com/pk_mineral_collection/reel/Dhh_3WMigVR/';

    const android = getInstagramLinkBehavior(url, 'Mozilla/5.0 (Linux; Android 14; Pixel 8)');
    expect(android.platform).toBe('android');
    expect(android.href).toContain('intent://www.instagram.com/reel/Dhh_3WMigVR/');
    expect(android.href).toContain('package=com.instagram.android');

    const ios = getInstagramLinkBehavior(url, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
    expect(ios.platform).toBe('ios');
    expect(ios.href).toBe('https://www.instagram.com/reel/Dhh_3WMigVR/');
    expect(ios.target).toBeUndefined();

    const desktop = getInstagramLinkBehavior(url, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    expect(desktop.platform).toBe('desktop');
    expect(desktop.href).toBe('https://www.instagram.com/reel/Dhh_3WMigVR/');
    expect(desktop.target).toBe('_blank');
  });
});
