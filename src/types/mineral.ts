export interface RawInstagramMedia {
  id: string;
  caption?: string;
  media_type?: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
}

export interface SpecimenRecord {
  id: string;
  shortcode: string;
  permalink: string;
  thumbnailUrl?: string;
  caption: string;
  timestamp: string;
  mineralNameJa: string;
  mineralNameEn: string;
  mineralTypes: string[];
  localityJa: string;
  localityEn: string;
  countryCode: string;
  countryNameJa: string;
  countryNameEn: string;
  regionName: string;
  mineKey: string;
  mineNameJa: string;
  mineNameEn: string;
  lat: number;
  lng: number;
  geocodeSource: 'dictionary' | 'cache' | 'nominatim' | 'country_fallback';
  sizeText?: string;
  priceText?: string;
  isCatalogSeed?: boolean;
}

export interface MineGroup {
  mineKey: string;
  mineNameJa: string;
  mineNameEn: string;
  countryCode: string;
  countryNameJa: string;
  countryNameEn: string;
  regionName: string;
  lat: number;
  lng: number;
  displayLat: number;
  displayLng: number;
  count: number;
  specimens: SpecimenRecord[];
}

export interface CountryGroup {
  countryCode: string;
  countryNameJa: string;
  countryNameEn: string;
  lat: number;
  lng: number;
  bounds: [[number, number], [number, number]];
  count: number;
  mineCount: number;
  mines: MineGroup[];
}

export interface MineralDataset {
  account: string;
  lastSyncedAt: string;
  totalFetchedPosts: number;
  skippedPosts: number;
  syncSource: 'seed' | 'graph_api' | 'vercel_api' | 'cli' | 'import';
  specimens: SpecimenRecord[];
}

export type ApiMode = 'auto' | 'instagram_login' | 'facebook_graph' | 'vercel';

export interface SyncSettings {
  apiMode: ApiMode;
  accessToken: string;
  igUserId: string;
  fullSync: boolean;
  githubOwner: string;
  githubRepo: string;
  githubBranch: string;
  githubToken: string;
}

export interface SyncProgress {
  phase: 'idle' | 'fetching' | 'parsing' | 'geocoding' | 'done' | 'error';
  message: string;
  current?: number;
  total?: number;
}

export type ViewMode = 'world' | 'country' | 'mine';

export interface CountryMaster {
  code: string;
  nameJa: string;
  nameEn: string;
  aliases: string[];
  center: [number, number];
  bounds: [[number, number], [number, number]];
}

export interface KnownMineEntry {
  key: string;
  countryCode: string;
  mineNameJa: string;
  mineNameEn: string;
  regionName: string;
  aliases: string[];
  lat: number;
  lng: number;
}
