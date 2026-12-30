import { Clock, Gem, LogOut, RefreshCw, Settings, UploadCloud } from 'lucide-react';
import type { SyncProgress } from '../types/mineral';

interface HeaderBarProps {
  mode: 'public' | 'admin';
  lastSyncedAt: string;
  totalSpecimens: number;
  countryCount: number;
  syncSource: string;
  isSyncing?: boolean;
  syncProgress?: SyncProgress;
  pendingPublishCount?: number;
  onSyncClick?: () => void;
  onPublishClick?: () => void;
  onOpenSettings?: () => void;
  onLogout?: () => void;
}

function formatSyncDate(isoString: string): string {
  if (!isoString) return '読み込み中...';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function HeaderBar({
  mode,
  lastSyncedAt,
  totalSpecimens,
  countryCount,
  syncSource,
  isSyncing = false,
  syncProgress,
  pendingPublishCount = 0,
  onSyncClick,
  onPublishClick,
  onOpenSettings,
  onLogout,
}: HeaderBarProps) {
  const isAdmin = mode === 'admin';
  const formattedDate = formatSyncDate(lastSyncedAt);
  const sourceLabel =
    syncSource === 'graph_api' || syncSource === 'vercel_api' || syncSource === 'cli'
      ? 'API同期'
      : syncSource === 'import'
        ? 'JSON読込'
        : '公開データ';

  return (
    <>
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo-mark" aria-hidden="true">
            <Gem size={20} strokeWidth={2.2} />
          </div>
          <div className="header-titles">
            <h1 className="header-title">
              <span className="header-title-text">PK Mineral World Map</span>
              {isAdmin && <span className="admin-mode-badge">管理者</span>}
            </h1>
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
            <span>{isAdmin ? '最終取込' : '最終更新'}: {formattedDate}</span>
            <span className="sync-meta-count">
              {totalSpecimens}点 / {countryCount}ヶ国
            </span>
          </div>

          {isAdmin && (
            <>
              <button
                type="button"
                className="sync-btn"
                onClick={onSyncClick}
                disabled={isSyncing}
                title="Instagramから最新の鉱物投稿を取り込みます"
              >
                <RefreshCw size={14} className={isSyncing ? 'is-spinning' : undefined} />
                <span>
                  {isSyncing
                    ? syncProgress?.message.slice(0, 14) || '取込中...'
                    : '最新情報を取り込む'}
                </span>
              </button>

              <button
                type="button"
                className={`publish-btn ${pendingPublishCount > 0 ? 'has-changes' : ''}`}
                onClick={onPublishClick}
                disabled={isSyncing}
                title="取り込んだ内容を一般アクセスサイトへ反映します"
              >
                <UploadCloud size={14} />
                <span>
                  本番反映{pendingPublishCount > 0 ? ` (${pendingPublishCount})` : ''}
                </span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={onOpenSettings}
                aria-label="Instagram連携・本番反映設定を開く"
                title="Instagram連携・本番反映・パスワード設定"
              >
                <Settings size={16} />
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={onLogout}
                aria-label="管理者画面からログアウト"
                title="ログアウト"
              >
                <LogOut size={16} />
              </button>
            </>
          )}
        </div>
      </header>

      <div className="mobile-sync-strip">
        <span>{isAdmin ? '最終取込' : '最終更新'}: {formattedDate}</span>
        <span>
          {totalSpecimens}点 / {countryCount}ヶ国
          {isAdmin ? `（${sourceLabel}）` : ''}
        </span>
      </div>
    </>
  );
}
