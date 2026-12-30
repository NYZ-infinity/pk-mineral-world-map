import { Download, RefreshCw, RotateCcw, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import type { ApiMode, MineralDataset, SyncSettings } from '../types/mineral';

interface SyncSettingsModalProps {
  isOpen: boolean;
  noticeMessage?: string;
  settings: SyncSettings;
  dataset: MineralDataset;
  isSyncing: boolean;
  onClose: () => void;
  onSaveAndSync: (nextSettings: SyncSettings) => void;
  onSaveOnly: (nextSettings: SyncSettings) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetToSeed: () => void;
}

export function SyncSettingsModal({
  isOpen,
  noticeMessage,
  settings,
  dataset,
  isSyncing,
  onClose,
  onSaveAndSync,
  onSaveOnly,
  onExportJson,
  onImportJson,
  onResetToSeed,
}: SyncSettingsModalProps) {
  const [apiMode, setApiMode] = useState<ApiMode>(settings.apiMode);
  const [accessToken, setAccessToken] = useState(settings.accessToken);
  const [igUserId, setIgUserId] = useState(settings.igUserId);
  const [fullSync, setFullSync] = useState(settings.fullSync);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const currentSettings: SyncSettings = {
    apiMode,
    accessToken: accessToken.trim(),
    igUserId: igUserId.trim(),
    fullSync,
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="settings-modal-title">Instagram連携・データ管理</h2>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="閉じる">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {noticeMessage && <div className="modal-hint-banner">{noticeMessage}</div>}

          <div className="form-field">
            <label htmlFor="api-mode-select">API連携方式</label>
            <select
              id="api-mode-select"
              value={apiMode}
              onChange={(e) => setApiMode(e.target.value as ApiMode)}
            >
              <option value="auto">自動判定（トークン入力時は直接接続 / 未入力時は /api/sync）</option>
              <option value="instagram_login">Instagram Graph API（Instagramログイン版）</option>
              <option value="facebook_graph">Instagram Graph API（Facebookログイン版・IGユーザーID要）</option>
              <option value="vercel">サーバーAPI経由（Vercel /api/sync）</option>
            </select>
          </div>

          {apiMode !== 'vercel' && (
            <>
              <div className="form-field">
                <label htmlFor="ig-token-input">アクセストークン（このブラウザ内にのみ保存）</label>
                <input
                  id="ig-token-input"
                  type="password"
                  placeholder="IGAA... または EAA..."
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <div className="form-field">
                <label htmlFor="ig-user-id-input">IGユーザーID（空欄時はトークンから自動検出）</label>
                <input
                  id="ig-user-id-input"
                  type="text"
                  placeholder="空欄で自動検出（または 178414...）"
                  value={igUserId}
                  onChange={(e) => setIgUserId(e.target.value)}
                />
              </div>
            </>
          )}

          <label className="form-checkbox">
            <input
              type="checkbox"
              checked={fullSync}
              onChange={(e) => setFullSync(e.target.checked)}
            />
            <span>全件再取り込みを実行する（通常は差分のみ高速取得）</span>
          </label>

          <div className="modal-note">
            <strong>運用メモ（公開時の安全性）:</strong>
            <br />
            一般公開サイト（GitHub Pages / Vercel）でトークンを第三者に公開したくない場合は、
            <code>npm run sync -- --download-thumbnails</code> で生成した
            <code>minerals.json</code> を配置するか、Vercel の環境変数
            <code>INSTAGRAM_ACCESS_TOKEN</code> に設定してご利用ください。
          </div>

          <div className="modal-section-divider" />

          <div className="form-field">
            <label>データの書き出し・読み込み（現在: {dataset.specimens.length}件）</label>
            <div className="modal-btn-row">
              <button type="button" className="btn-secondary" onClick={onExportJson}>
                <Download size={14} />
                <span>JSONを書き出し</span>
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                <span>JSONを読み込み</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <button type="button" className="btn-danger-outline" onClick={onResetToSeed}>
                <RotateCcw size={14} />
                <span>初期データに戻す</span>
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={() => onSaveOnly(currentSettings)}>
            設定だけ保存
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onSaveAndSync(currentSettings)}
            disabled={isSyncing}
          >
            <RefreshCw size={14} className={isSyncing ? 'is-spinning' : undefined} />
            <span>保存して今すぐ取り込む</span>
          </button>
        </div>
      </div>
    </div>
  );
}
