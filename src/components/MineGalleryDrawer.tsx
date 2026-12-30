import { ChevronLeft, ChevronRight, ExternalLink, Gem, X } from 'lucide-react';
import { useEffect, useRef, useState, type WheelEvent } from 'react';
import { resolveAssetUrl, type AssetBasePrefix } from '../lib/assetPath';
import { getSpecimenKey } from '../lib/importDiff';
import { getInstagramLinkBehavior } from '../lib/instagramLink';
import type { MineGroup, SpecimenRecord } from '../types/mineral';

interface MineGalleryDrawerProps {
  mine: MineGroup;
  assetBasePrefix?: AssetBasePrefix;
  highlightedKeys?: Set<string>;
  onClose: () => void;
}

function SpecimenCard({
  specimen,
  assetBasePrefix,
  isNew,
}: {
  specimen: SpecimenRecord;
  assetBasePrefix: AssetBasePrefix;
  isNew: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const linkInfo = getInstagramLinkBehavior(specimen.permalink);
  const resolvedThumb = resolveAssetUrl(specimen.thumbnailUrl, assetBasePrefix);
  const hasImage = Boolean(resolvedThumb) && !imgFailed;
  const displayDate = specimen.timestamp ? specimen.timestamp.slice(0, 10).replace(/-/g, '/') : '';

  return (
    <article className={`specimen-card ${isNew ? 'is-new-import' : ''}`}>
      <a
        href={linkInfo.href}
        target={linkInfo.target}
        rel={linkInfo.rel}
        className="specimen-image-link"
        title={linkInfo.openLabel}
        aria-label={`${specimen.mineralNameJa}のInstagramリールを開く`}
      >
        {hasImage ? (
          <img
            src={resolvedThumb}
            alt={specimen.mineralNameJa}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="specimen-fallback-art">
            <Gem size={30} strokeWidth={1.6} color="#fbbf24" />
            <span className="specimen-fallback-label">
              {specimen.isCatalogSeed
                ? 'API同期でサムネイルを表示'
                : 'Instagramリールを開く'}
            </span>
          </div>
        )}
        {isNew && <span className="specimen-new-badge">今回取込</span>}
        <span className="specimen-reel-tag">
          <ExternalLink size={10} />
          <span>{specimen.shortcode ? 'リール' : 'Instagram'}</span>
        </span>
      </a>

      <div className="specimen-info">
        <h4 className="specimen-name-ja" title={specimen.mineralNameJa}>
          {specimen.mineralNameJa}
        </h4>
        <p className="specimen-name-en" title={specimen.mineralNameEn}>
          {specimen.mineralNameEn}
        </p>
        <div className="specimen-meta">
          {specimen.sizeText && <span className="specimen-meta-line">{specimen.sizeText}</span>}
          {displayDate && <span className="specimen-meta-line specimen-meta-date">{displayDate}</span>}
        </div>
      </div>
    </article>
  );
}

export function MineGalleryDrawer({
  mine,
  assetBasePrefix = './',
  highlightedKeys,
  onClose,
}: MineGalleryDrawerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [mine.mineKey]);

  const scrollByAmount = (delta: number) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  return (
    <section className="mine-drawer" aria-label={`${mine.mineNameJa}の産出鉱物一覧`}>
      <div className="mine-drawer-header">
        <div className="mine-drawer-title-area">
          <div className="mine-drawer-marker-chip" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 22">
              <polygon points="12,1 23,21 1,21" fill="#dc2626" />
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="mine-drawer-heading">{mine.mineNameJa}</h3>
            <p className="mine-drawer-sub">
              {mine.mineNameEn} / {mine.countryNameJa}
              {mine.regionName ? `（${mine.regionName}）` : ''}
            </p>
          </div>
        </div>

        <div className="mine-drawer-controls">
          <span className="mine-count-badge">全{mine.count}件</span>
          <button
            type="button"
            className="drawer-scroll-btn"
            onClick={() => scrollByAmount(-420)}
            aria-label="左へスクロール"
            title="左へスクロール"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="drawer-scroll-btn"
            onClick={() => scrollByAmount(420)}
            aria-label="右へスクロール"
            title="右へスクロール"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="鉱物一覧を閉じる"
            title="鉱物一覧を閉じる"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div ref={trackRef} className="mine-gallery-track" onWheel={handleWheel}>
        {mine.specimens.map((specimen) => (
          <SpecimenCard
            key={`${specimen.id}-${specimen.shortcode}`}
            specimen={specimen}
            assetBasePrefix={assetBasePrefix}
            isNew={Boolean(highlightedKeys?.has(getSpecimenKey(specimen)))}
          />
        ))}
      </div>
    </section>
  );
}
