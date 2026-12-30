import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { computeCountryMarkerDiameter } from '../lib/aggregator';
import { getSpecimenKey } from '../lib/importDiff';
import {
  computeMercatorCanvasSize,
  OSM_TILE_BOUNDS,
  WORLD_CENTER,
  WORLD_MAX_BOUNDS,
  type MercatorCanvasSize,
} from '../lib/mapGeometry';
import type { CountryGroup, MineGroup, ViewMode } from '../types/mineral';

interface WorldMapCanvasProps {
  viewMode: ViewMode;
  countries: CountryGroup[];
  selectedCountry: CountryGroup | null;
  selectedMine: MineGroup | null;
  mineralFilter: string;
  highlightedKeys?: Set<string>;
  isLoading?: boolean;
  onSelectCountry: (countryCode: string) => void;
  onSelectMine: (mineKey: string) => void;
  onBackToWorld: () => void;
  onClearMineralFilter: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createCountryIcon(count: number, maxCount: number, hasNew: boolean): L.DivIcon {
  const diameter = computeCountryMarkerDiameter(count, maxCount);
  const fontSize = diameter >= 52 ? 15 : diameter >= 40 ? 13 : 11;
  const newTag = hasNew ? '<span class="pk-new-pill">NEW</span>' : '';
  return L.divIcon({
    className: 'pk-country-marker-wrap',
    iconSize: [diameter, diameter],
    iconAnchor: [diameter / 2, diameter / 2],
    html: `<div class="pk-country-dot ${hasNew ? 'has-new' : ''}" style="font-size:${fontSize}px">${count}${newTag}</div>`,
  });
}

function createMineIcon(count: number, isSelected: boolean, hasNew: boolean): L.DivIcon {
  const fill = isSelected ? '#dc2626' : hasNew ? '#059669' : '#0f766e';
  const stroke = '#ffffff';
  const size = isSelected ? 34 : 28;
  const badgeHtml =
    count > 1 ? `<span class="pk-mine-badge">${count}</span>` : '';
  const newTag = hasNew ? '<span class="pk-new-pill is-mine">NEW</span>' : '';
  const pulseHtml = isSelected || hasNew ? '<span class="pk-mine-pulse"></span>' : '';

  return L.divIcon({
    className: 'pk-mine-marker-wrap',
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 2],
    html: `
      <div class="pk-mine-triangle ${isSelected ? 'is-selected' : ''} ${hasNew ? 'has-new' : ''}" style="width:${size}px;height:${size}px;">
        ${pulseHtml}
        <svg width="${size}" height="${size}" viewBox="0 0 32 30" aria-hidden="true">
          <polygon points="16,2 30,27 2,27" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 3px 5px rgba(15,23,42,0.35));" />
        </svg>
        ${badgeHtml}
        ${newTag}
      </div>
    `,
  });
}

export function WorldMapCanvas({
  viewMode,
  countries,
  selectedCountry,
  selectedMine,
  mineralFilter,
  highlightedKeys,
  isLoading = false,
  onSelectCountry,
  onSelectMine,
  onBackToWorld,
  onClearMineralFilter,
}: WorldMapCanvasProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const lastCameraKeyRef = useRef<string>('');
  const viewModeRef = useRef<ViewMode>(viewMode);
  const worldZoomRef = useRef<number>(1.8);

  const [canvasSize, setCanvasSize] = useState<MercatorCanvasSize | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  // 表示エリアの高さ基準でメルカトル図法の1世界キャンバスサイズを算出（拡大・縮小でも不変）
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const next = computeMercatorCanvasSize(rect.width, rect.height);
      worldZoomRef.current = next.worldZoom;
      setCanvasSize((prev) =>
        prev && prev.width === next.width && prev.height === next.height ? prev : next
      );
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Leaflet 初期化（EPSG:3857 メルカトル図法・1世界のみ・重複禁止）
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialZoom = worldZoomRef.current;
    const map = L.map(containerRef.current, {
      crs: L.CRS.EPSG3857,
      center: WORLD_CENTER,
      zoom: initialZoom,
      minZoom: initialZoom,
      maxZoom: 16,
      zoomSnap: 0,
      zoomDelta: 0.75,
      wheelPxPerZoomLevel: 90,
      worldCopyJump: false,
      maxBounds: L.latLngBounds(WORLD_MAX_BOUNDS),
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      noWrap: true,
      bounds: OSM_TILE_BOUNDS,
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = markerLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  // キャンバスサイズ確定／リサイズ時に Leaflet のサイズ・最小ズーム・世界地図フィットを同期
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !canvasSize) return;

    const frameId = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
      map.setMinZoom(canvasSize.worldZoom);

      if (viewModeRef.current === 'world') {
        map.setView(WORLD_CENTER, canvasSize.worldZoom, { animate: false });
      } else if (map.getZoom() < canvasSize.worldZoom) {
        map.setZoom(canvasSize.worldZoom, { animate: false });
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [canvasSize]);

  // マーカー描画（世界地図: 国別● / 拡大時: 国内鉱山▲）
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (viewMode === 'world' || !selectedCountry) {
      const maxCount = countries.reduce((max, c) => Math.max(max, c.count), 1);
      for (const country of countries) {
        const hasNew =
          Boolean(highlightedKeys && highlightedKeys.size > 0) &&
          country.mines.some((m) =>
            m.specimens.some((s) => highlightedKeys!.has(getSpecimenKey(s)))
          );
        const marker = L.marker([country.lat, country.lng], {
          icon: createCountryIcon(country.count, maxCount, hasNew),
          title: `${country.countryNameJa}（${country.count}件）`,
          zIndexOffset: (hasNew ? 5000 : 0) + country.count * 10,
        });

        marker.bindTooltip(
          `<div>${escapeHtml(country.countryNameJa)}（${escapeHtml(country.countryNameEn)}）${hasNew ? ' [今回取込あり]' : ''}</div>` +
            `<div style="font-weight:400;color:#cbd5e1;margin-top:2px;">鉱物 ${country.count}件 / 鉱山 ${country.mineCount}ヶ所</div>`,
          {
            direction: 'top',
            offset: [0, -14],
            className: 'pk-map-tooltip',
          }
        );

        marker.on('click', () => {
          onSelectCountry(country.countryCode);
        });

        marker.addTo(layer);
      }
      return;
    }

    // 国または鉱山の拡大表示時は、そのエリア内の全鉱山に▲をプロット
    for (const mine of selectedCountry.mines) {
      const isSelected = selectedMine?.mineKey === mine.mineKey;
      const hasNew =
        Boolean(highlightedKeys && highlightedKeys.size > 0) &&
        mine.specimens.some((s) => highlightedKeys!.has(getSpecimenKey(s)));
      const marker = L.marker([mine.displayLat, mine.displayLng], {
        icon: createMineIcon(mine.count, isSelected, hasNew),
        title: `${mine.mineNameJa}（${mine.count}件）`,
        zIndexOffset: isSelected ? 1000 : (hasNew ? 800 : 0) + mine.count * 10,
      });

      marker.bindTooltip(
        `<div>${escapeHtml(mine.mineNameJa)}${hasNew ? ' [今回取込あり]' : ''}</div>` +
          `<div style="font-weight:400;color:#cbd5e1;margin-top:2px;">${escapeHtml(mine.countryNameJa)} / 産出鉱物 ${mine.count}件</div>`,
        {
          direction: 'top',
          offset: [0, -28],
          className: 'pk-map-tooltip',
        }
      );

      marker.on('click', () => {
        onSelectMine(mine.mineKey);
      });

      marker.addTo(layer);
    }
  }, [viewMode, countries, selectedCountry, selectedMine, highlightedKeys, onSelectCountry, onSelectMine]);

  // カメラ遷移制御（キャンバスサイズは維持したまま内部ズーム・移動のみ行う）
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !canvasSize) return;

    const cameraKey =
      viewMode === 'world'
        ? 'world'
        : viewMode === 'country' && selectedCountry
          ? `country:${selectedCountry.countryCode}`
          : viewMode === 'mine' && selectedMine
            ? `mine:${selectedMine.mineKey}`
            : 'world';

    if (lastCameraKeyRef.current === cameraKey) return;
    lastCameraKeyRef.current = cameraKey;

    if (viewMode === 'world' || !selectedCountry) {
      map.flyTo(WORLD_CENTER, canvasSize.worldZoom, { duration: 0.6 });
      return;
    }

    if (viewMode === 'country') {
      const bounds = L.latLngBounds(selectedCountry.bounds);
      map.flyToBounds(bounds, {
        paddingTopLeft: [40, 64],
        paddingBottomRight: [40, 40],
        maxZoom: 8,
        duration: 0.6,
      });
      return;
    }

    if (viewMode === 'mine' && selectedMine) {
      const targetZoom = Math.max(8, canvasSize.worldZoom);
      const point = map.project([selectedMine.displayLat, selectedMine.displayLng], targetZoom);
      // キャンバス高さが十分あるときのみ下部ドロワー回避のため南側へオフセット
      const offsetY = canvasSize.height >= 420 ? Math.round(canvasSize.height * 0.25) : 0;
      const shiftedCenter = map.unproject(L.point(point.x, point.y + offsetY), targetZoom);
      map.flyTo(shiftedCenter, targetZoom, { duration: 0.6 });
    }
  }, [viewMode, selectedCountry, selectedMine, canvasSize]);

  const showBackButton = viewMode !== 'world' && selectedCountry !== null;

  return (
    <main ref={stageRef} className="map-stage">
      <div
        className="map-canvas-frame"
        style={
          canvasSize
            ? { width: `${canvasSize.width}px`, height: `${canvasSize.height}px` }
            : { width: '100%', height: '100%' }
        }
      >
        <div ref={containerRef} className="leaflet-host" aria-label="世界の鉱物産地マップ" />

        {showBackButton && (
          <>
            <button
              type="button"
              className="map-back-btn"
              onClick={onBackToWorld}
              title="世界地図の表示に戻ります"
            >
              <ArrowLeft size={16} />
              <span>世界地図に戻る</span>
            </button>

            <div className="map-breadcrumb">
              <MapPin size={13} />
              <span>{selectedCountry.countryNameJa}</span>
              {selectedMine && (
                <>
                  <span>/</span>
                  <span>{selectedMine.mineNameJa}</span>
                </>
              )}
            </div>
          </>
        )}

        {!selectedMine && (
          <div className="map-legend" aria-hidden="true">
            {viewMode === 'world' ? (
              <div className="legend-row">
                <span className="legend-dot" />
                <span>産地（国別・円の大きさ＝鉱物数）</span>
              </div>
            ) : (
              <>
                <div className="legend-row">
                  <span className="legend-triangle" />
                  <span>鉱山（クリックで鉱物一覧を表示）</span>
                </div>
                <div className="legend-row">
                  <span className="legend-triangle is-selected" />
                  <span>選択中の鉱山</span>
                </div>
              </>
            )}
          </div>
        )}

        {!isLoading && countries.length === 0 && (
          <div className="map-empty-overlay">
            <div className="map-empty-card">
              <p>
                {mineralFilter
                  ? `「${mineralFilter}」に該当する産地が見つかりませんでした。`
                  : '表示できる鉱物産地データがまだ登録されていません。'}
              </p>
              {mineralFilter && (
                <button type="button" className="btn-primary" onClick={onClearMineralFilter}>
                  絞り込みを解除する
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
