// Web メルカトル図法（EPSG:3857）の正規化座標ヘルパー
const MIN_LAT = -60;
const MAX_LAT = 82;

export function latToMercatorY(lat: number): number {
  const rad = (lat * Math.PI) / 180;
  return 0.5 - Math.log(Math.tan(Math.PI / 4 + rad / 2)) / (2 * Math.PI);
}

export function mercatorYToLat(y: number): number {
  const n = Math.PI - 2 * Math.PI * y;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

const TOP_Y = latToMercatorY(MAX_LAT);
const BOTTOM_Y = latToMercatorY(MIN_LAT);

// 経度360°（幅=1.0）に対する北緯82°〜南緯60°のメルカトル高さ比率（約 1.5798:1）
export const MERCATOR_ASPECT = 1 / (BOTTOM_Y - TOP_Y);

// 初期表示時の中心緯度（北緯82°と南緯60°のメルカトルYの中点）
export const WORLD_CENTER: [number, number] = [
  mercatorYToLat((TOP_Y + BOTTOM_Y) / 2),
  0,
];

// 経度を -180°〜+180° に厳密固定し、横方向の重複表示を防止する
export const WORLD_MAX_BOUNDS: [[number, number], [number, number]] = [
  [-65, -180],
  [84, 180],
];

// OpenStreetMap 標準タイルの最大有効境界
export const OSM_TILE_BOUNDS: [[number, number], [number, number]] = [
  [-85.05112878, -180],
  [85.05112878, 180],
];

export interface MercatorCanvasSize {
  width: number;
  height: number;
  worldZoom: number;
}

/**
 * 表示エリアの高さを基準に、メルカトル図法の縦横比を維持した1世界分のキャンバスサイズを算出する。
 * 横幅が足りない端末（スマホ縦画面など）のみ横幅上限に収めて縦横比を維持する。
 */
export function computeMercatorCanvasSize(
  stageWidth: number,
  stageHeight: number
): MercatorCanvasSize {
  const safeW = Math.max(256, Math.floor(stageWidth));
  const safeH = Math.max(162, Math.floor(stageHeight));

  let height = safeH;
  let width = Math.round(height * MERCATOR_ASPECT);

  if (width > safeW) {
    width = safeW;
    height = Math.max(162, Math.round(width / MERCATOR_ASPECT));
  }

  // 1世界（経度360° = 256 * 2^zoom px）をキャンバス横幅と厳密一致させる
  const worldZoom = Math.log2(width / 256);

  return { width, height, worldZoom };
}
