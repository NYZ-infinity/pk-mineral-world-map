import { Clock, Gem, RefreshCw, Settings } from 'lucide-react';
import type { SyncProgress } from '../types/mineral';

interface HeaderBarProps {
  lastSyncedAt: string;
  totalSpecimens: number;
  countryCount: number;
  syncSource: string;
  isSyncing: boolean;
  syncProgress: SyncProgress;
  onSyncClick: () => void;
  onOpenSettings: () => void;
}

function formatSyncDate(isoString: string): string {
  if (!isoString) return '未取り込み';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function HeaderBar({
  lastSyncedAt,
  totalSpecimens,
  countryCount,
  syncSource,
  isSyncing,
  syncProgress,
  onSyncClick,
  onOpenSettings,
}: HeaderBarProps) {
  const formattedDate = formatSyncDate(lastSyncedAt);
  const sourceLabel =
    syncSource === 'graph_api' || syncSource === 'vercel_api' || syncSource === 'cli'
      ? 'API同期'
      : syncSource === 'import'
        ? 'JSON読込'
        : '初期データ';

  return (
    <>
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo-mark" aria-hidden="true">
            <Gem size={20} strokeWidth={2.2} />
          </div>
          <div className="header-titles">
            <h1 className="header-title">PK Mineral World Map</h1>
            <p className="header-subtitle">
              <span>世界の鉱物産地マップ</span>
              <span>/</span>
              <a
                href="https://www.instagram.com/pk_mineral_collection/"
                target="_blank"
                rel="noopener noreferrer"
              >
                @pk_mineral_collection
              </a>
            </p>
          </div>
        </div>

        <div className="header-actions">
          <div className="sync-meta-pill" title={`データ種別: ${sourceLabel}`}>
            <Clock size={13} />
            <span>最終取込: {formattedDate}</span>
            <span className="sync-meta-count">
              {totalSpecimens}点 / {countryCount}ヶ国
            </span>
          </div>

          <button
            type="button"
            className="sync-btn"
            onClick={onSyncClick}
            disabled={isSyncing}
            title="Instagramから最新の鉱物投稿を取り込みます"
          >
            <RefreshCw size={14} className={isSyncing ? 'is-spinning' : undefined} />
            <span>{isSyncing ? syncProgress.message.slice(0, 14) || '取込中...' : '最新情報を取り込む'}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Instagram連携・データ設定を開く"
            title="Instagram連携・データ設定"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <div className="mobile-sync-strip">
        <span>最終取込: {formattedDate}</span>
        <span>
          {totalSpecimens}点 / {countryCount}ヶ国（{sourceLabel}）
        </span>
      </div>
    </>
  );
}
