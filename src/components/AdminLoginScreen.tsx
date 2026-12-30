import { ArrowLeft, Gem, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { getActiveAdminUsername, verifyAdminLogin } from '../lib/adminAuth';

interface AdminLoginScreenProps {
  onSuccess: () => void;
}

export function AdminLoginScreen({ onSuccess }: AdminLoginScreenProps) {
  const [username, setUsername] = useState(getActiveAdminUsername());
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsChecking(true);
    try {
      const ok = await verifyAdminLogin(username, password);
      if (ok) {
        onSuccess();
      } else {
        setError('管理者IDまたはパスワードが正しくありません。');
      }
    } catch {
      setError('認証処理中にエラーが発生しました。');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="header-logo-mark" aria-hidden="true">
            <Gem size={22} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="login-title">PK Mineral World Map</h1>
            <p className="login-subtitle">管理者画面ログイン</p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="login-form">
          <div className="form-field">
            <label htmlFor="admin-login-id">管理者ID</label>
            <input
              id="admin-login-id"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="admin-login-password">パスワード</label>
            <input
              id="admin-login-password"
              type="password"
              autoComplete="current-password"
              placeholder="パスワードを入力"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary login-submit" disabled={isChecking}>
            <Lock size={15} />
            <span>{isChecking ? '認証中...' : 'ログイン'}</span>
          </button>
        </form>

        <div className="login-footer">
          <a href="../" className="login-back-link">
            <ArrowLeft size={14} />
            <span>一般公開サイトを表示する</span>
          </a>
        </div>
      </div>
    </div>
  );
}
