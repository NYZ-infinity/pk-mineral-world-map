import { describe, expect, it } from 'vitest';
import {
  computeMercatorCanvasSize,
  MERCATOR_ASPECT,
  WORLD_CENTER,
  WORLD_MAX_BOUNDS,
} from '../mapGeometry';

describe('mapGeometry (Mercator 1-world projection)', () => {
  it('ワイド画面では表示エリアの高さを基準に縦横比を維持し、1世界幅とズームが厳密一致する', () => {
    const size = computeMercatorCanvasSize(1920, 800);
    expect(size.height).toBe(800);
    expect(size.width).toBe(Math.round(800 * MERCATOR_ASPECT));
    expect(256 * Math.pow(2, size.worldZoom)).toBeCloseTo(size.width, 5);
  });

  it('狭幅画面（スマホ縦画面）では横幅内に収めつつ同じ縦横比を維持する', () => {
    const size = computeMercatorCanvasSize(390, 650);
    expect(size.width).toBe(390);
    expect(size.height).toBe(Math.round(390 / MERCATOR_ASPECT));
    expect(size.width / size.height).toBeCloseTo(MERCATOR_ASPECT, 2);
  });

  it('経度境界が -180..+180 に固定され、中心経度が 0 である', () => {
    expect(WORLD_CENTER[1]).toBe(0);
    expect(WORLD_MAX_BOUNDS[0][1]).toBe(-180);
    expect(WORLD_MAX_BOUNDS[1][1]).toBe(180);
  });
});
