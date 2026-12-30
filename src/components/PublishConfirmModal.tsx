import { CheckCircle2, Download, ExternalLink, RefreshCw, Settings, UploadCloud, X } from 'lucide-react';
import type { PublishResult } from '../lib/githubPublish';
import type { DatasetDiff } from '../lib/importDiff';
import type { MineralDataset } from '../types/mineral';

interface PublishConfirmModalProps {
  isOpen: boolean;
  publishedDataset: MineralDataset | null;
  draftDataset: MineralDataset;
  diff: DatasetDiff;
  hasGitHubToken: boolean;
  isPublishing: boolean;
  publishMessage: string;
  publishError: string;
  publishResult: PublishResult | null;
  onClose: () => void;
  onConfirmPublish: () => void;
  onOpenSettings: () => void;
  onExportJson: () => void;
}

function formatDate(iso: string | undefined): string {
  if (!iso) return '未設定';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PublishConfirmModal({
  isOpen,
  publishedDataset,
  draftDataset,
  diff,
  hasGitHubToken,
  isPublishing,
  publishMessage,
  publishError,
  publishResult,
  onClose,
  onConfirmPublish,
  onOpenSettings,
  onExportJson,
}: PublishConfirmModalProps) {
  if (!isOpen) return null;

  const previewAdded = diff.addedSpecimens.slice(0, 20);
  const remainingAdded = Math.max(0, diff.addedSpecimens.length - previewAdded.length);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="publish-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="publish-modal-title">一般サイトへ本番反映</h2>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="閉じる">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {publishResult ? (
            <div className="publish-success-box">
              <div className="publish-success-title">
                <CheckCircle2 size={18} />
                <span>本番反映リクエストを送信しました</span>
              </div>
              <p className="publish-success-text">
                GitHub Actions が新規サムネイルの保存・再ビルド・公開を自動実行します（反映完了まで約1〜2分）。
              </p>
              <div className="publish-links">
                <a href={publishResult.publicUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={13} />
                  <span>一般公開サイトを開く</span>
                </a>
                <a href={publishResult.actionsUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={13} />
                  <span>反映の進捗（GitHub Actions）を見る</span>
                </a>
                <a href={publishResult.commitUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={13} />
                  <span>コミット履歴を見る</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="publish-compare-grid">
                <div className="publish-stat-card">
                  <span className="publish-stat-label">現在の本番公開中</span>
                  <strong className="publish-stat-value">
                    {publishedDataset ? `${publishedDataset.specimens.length}件` : '—'}
                  </strong>
                  <span className="publish-stat-date">
                    {formatDate(publishedDataset?.lastSyncedAt)}
                  </span>
                </div>
                <div className="publish-stat-card is-next">
                  <span className="publish-stat-label">反映後の内容</span>
                  <strong className="publish-stat-value">{draftDataset.specimens.length}件</strong>
                  <span className="publish-stat-date">
                    追加 {diff.addedSpecimens.length} / 更新 {diff.updatedCount} / 削除 {diff.removedCount}
                  </span>
                </div>
              </div>

              {diff.addedSpecimens.length > 0 && (
                <div className="publish-preview-box">
                  <div className="publish-preview-title">
                    今回追加される標本（{diff.addedSpecimens.length}件）
                  </div>
                  <ul className="publish-preview-list">
                    {previewAdded.map((s) => (
                      <li key={s.shortcode || s.id}>
                        <span className="publish-preview-mineral">{s.mineralNameJa}</span>
                        <span className="publish-preview-loc">
                          {s.countryNameJa} / {s.mineNameJa}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {remainingAdded > 0 && (
                    <div className="publish-preview-more">ほか {remainingAdded} 件</div>
                  )}
                </div>
              )}

              {!diff.hasChanges && (
                <div className="modal-note">
                  本番公開中のデータと差分はありません。最新のタイムスタンプ等で再反映したい場合のみ実行してください。
                </div>
              )}

              {!hasGitHubToken && (
                <div className="modal-hint-banner">
                  自動反映に必要な <strong>GitHub トークン（PAT）</strong> がまだ設定されていません。
                  設定画面でトークンを登録すると、ここから1クリックで一般公開サイトへ反映できます。
                  <div style={{ marginTop: 8 }}>
                    <button type="button" className="btn-secondary" onClick={onOpenSettings}>
                      <Settings size={13} />
                      <span>設定画面でGitHubトークンを登録する</span>
                    </button>
                  </div>
                </div>
              )}

              {isPublishing && (
                <div className="modal-note">
                  <RefreshCw size={13} className="is-spinning" style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {publishMessage || '本番反映を実行しています...'}
                </div>
              )}

              {publishError && <div className="login-error">{publishError}</div>}
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onExportJson}>
            <Download size={14} />
            <span>JSONをダウンロード</span>
          </button>
          {publishResult ? (
            <button type="button" className="btn-primary" onClick={onClose}>
              閉じる
            </button>
          ) : (
            <>
              <button type="button" className="btn-secondary" onClick={onClose} disabled={isPublishing}>
                キャンセル
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={onConfirmPublish}
                disabled={isPublishing || !hasGitHubToken}
              >
                <UploadCloud size={14} />
                <span>{isPublishing ? '反映中...' : '一般サイトへ本番反映を実行'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
