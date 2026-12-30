import { Download, KeyRound, RefreshCw, RotateCcw, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { getActiveAdminUsername, updateAdminCredentials } from '../lib/adminAuth';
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
  onResetToPublished: () => void;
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
  onResetToPublished,
}: SyncSettingsModalProps) {
  const [apiMode, setApiMode] = useState<ApiMode>(settings.apiMode);
  const [accessToken, setAccessToken] = useState(settings.accessToken);
  const [igUserId, setIgUserId] = useState(settings.igUserId);
  const [fullSync, setFullSync] = useState(settings.fullSync);
  const [githubOwner, setGithubOwner] = useState(settings.githubOwner || 'NYZ-infinity');
  const [githubRepo, setGithubRepo] = useState(settings.githubRepo || 'pk-mineral-world-map');
  const [githubBranch, setGithubBranch] = useState(settings.githubBranch || 'main');
  const [githubToken, setGithubToken] = useState(settings.githubToken || '');

  const [newAdminId, setNewAdminId] = useState(getActiveAdminUsername());
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [credStatus, setCredStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const currentSettings: SyncSettings = {
    apiMode,
    accessToken: accessToken.trim(),
    igUserId: igUserId.trim(),
    fullSync,
    githubOwner: githubOwner.trim(),
    githubRepo: githubRepo.trim(),
    githubBranch: githubBranch.trim() || 'main',
    githubToken: githubToken.trim(),
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  const handleUpdateCredentials = async () => {
    setCredStatus(null);
    try {
      await updateAdminCredentials(newAdminId, newAdminPassword);
      setNewAdminPassword('');
      setCredStatus({ kind: 'ok', text: '管理者ID・パスワードをこのブラウザに保存しました。' });
    } catch (err) {
      setCredStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : '更新に失敗しました。',
      });
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="settings-modal-title">管理者設定（連携・本番反映・認証）</h2>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="閉じる">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {noticeMessage && <div className="modal-hint-banner">{noticeMessage}</div>}

          <div className="settings-section-heading">1. Instagram Graph API 連携</div>

          <div className="form-field">
            <label htmlFor="api-mode-select">API連携方式</label>
            <select
              id="api-mode-select"
              value={apiMode}
              onChange={(e) => setApiMode(e.target.value as ApiMode)}
            >
              <option value="auto">自動判定（トークン入力時は直接接続 / 未入力時は /api/sync）</option>
              <option value="instagram_login">Instagram Graph API（Instagramログイン版）</option>
              <option value="facebook_graph">Instagram Graph API（Facebookログイン版・IGユーザーID自動検出）</option>
              <option value="vercel">サーバーAPI経由（Vercel /api/sync）</option>
            </select>
          </div>

          {apiMode !== 'vercel' && (
            <>
              <div className="form-field">
                <label htmlFor="ig-token-input">Instagram アクセストークン（このブラウザ内にのみ保存）</label>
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

          <div className="modal-section-divider" />

          <div className="settings-section-heading">2. 一般サイトへの本番反映（GitHub 自動デプロイ）</div>

          <div className="settings-row-3">
            <div className="form-field">
              <label htmlFor="gh-owner-input">オーナー</label>
              <input
                id="gh-owner-input"
                type="text"
                value={githubOwner}
                onChange={(e) => setGithubOwner(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="gh-repo-input">リポジトリ</label>
              <input
                id="gh-repo-input"
                type="text"
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="gh-branch-input">ブランチ</label>
              <input
                id="gh-branch-input"
                type="text"
                value={githubBranch}
                onChange={(e) => setGithubBranch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="gh-token-input">GitHub トークン（Fine-grained PAT / Contents: Read and write）</label>
            <input
              id="gh-token-input"
              type="password"
              placeholder="github_pat_... または ghp_..."
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="modal-note">
            トークンはすべてお使いのブラウザ内（<code>localStorage</code>）にのみ保存され、一般公開サイトへは一切送信・公開されません。
          </div>

          <div className="modal-section-divider" />

          <div className="settings-section-heading">3. 管理者ログインID・パスワード変更</div>
          <div className="settings-row-2">
            <div className="form-field">
              <label htmlFor="new-admin-id">新しい管理者ID</label>
              <input
                id="new-admin-id"
                type="text"
                value={newAdminId}
                onChange={(e) => setNewAdminId(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-admin-pass">新しいパスワード（6文字以上）</label>
              <input
                id="new-admin-pass"
                type="password"
                placeholder="変更する場合のみ入力"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
          </div>
          <div className="modal-btn-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void handleUpdateCredentials()}
            >
              <KeyRound size={14} />
              <span>ログイン情報を更新</span>
            </button>
          </div>
          {credStatus && (
            <div className={credStatus.kind === 'ok' ? 'modal-note' : 'login-error'}>
              {credStatus.text}
            </div>
          )}

          <div className="modal-section-divider" />

          <div className="form-field">
            <label>下書きデータの操作（現在: {dataset.specimens.length}件）</label>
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
              <button type="button" className="btn-danger-outline" onClick={onResetToPublished}>
                <RotateCcw size={14} />
                <span>本番データに戻す</span>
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
