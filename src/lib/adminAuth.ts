export const ADMIN_CRED_STORAGE_KEY = 'pk_mineral_admin_cred_v1';
export const ADMIN_SESSION_STORAGE_KEY = 'pk_mineral_admin_session_v1';
const PASSWORD_SALT = 'pkm-world-map-v1';

// デフォルト管理者情報（平文パスワードはソースに含めずソルト付きSHA-256ハッシュのみ保持）
const DEFAULT_ADMIN_USERNAME =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_USERNAME) || 'pk_admin';
const DEFAULT_ADMIN_PASSWORD_HASH =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PASSWORD_HASH) ||
  '2e9653d965c922f23364dc150d8506e1a7dda9d949254295e5fd36a9628d471c';

interface StoredCredential {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

interface AdminSession {
  username: string;
  loggedInAt: string;
}

function bytesToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export async function hashAdminPassword(username: string, password: string): Promise<string> {
  const payload = `${PASSWORD_SALT}::${username.trim()}::${password}`;
  const encoded = new TextEncoder().encode(payload);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(digest);
}

function loadStoredCredential(): StoredCredential | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ADMIN_CRED_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (typeof parsed.username === 'string' && typeof parsed.passwordHash === 'string') {
      return {
        username: parsed.username,
        passwordHash: parsed.passwordHash,
        updatedAt: parsed.updatedAt || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getActiveAdminUsername(): string {
  return loadStoredCredential()?.username || DEFAULT_ADMIN_USERNAME;
}

export async function verifyAdminLogin(username: string, password: string): Promise<boolean> {
  const trimmedUser = username.trim();
  if (!trimmedUser || !password) return false;

  const stored = loadStoredCredential();
  const expectedUser = stored?.username || DEFAULT_ADMIN_USERNAME;
  const expectedHash = stored?.passwordHash || DEFAULT_ADMIN_PASSWORD_HASH;

  if (trimmedUser !== expectedUser) return false;

  const actualHash = await hashAdminPassword(trimmedUser, password);
  if (actualHash !== expectedHash) return false;

  if (typeof sessionStorage !== 'undefined') {
    const session: AdminSession = {
      username: trimmedUser,
      loggedInAt: new Date().toISOString(),
    };
    sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  }
  return true;
}

export function getAdminSession(): AdminSession | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (typeof parsed.username === 'string' && parsed.username) {
      return {
        username: parsed.username,
        loggedInAt: parsed.loggedInAt || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isAdminLoggedIn(): boolean {
  return getAdminSession() !== null;
}

export function logoutAdmin(): void {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
}

export async function updateAdminCredentials(username: string, newPassword: string): Promise<void> {
  const trimmedUser = username.trim();
  if (!trimmedUser) {
    throw new Error('管理者IDを入力してください。');
  }
  if (newPassword.length < 6) {
    throw new Error('パスワードは6文字以上で設定してください。');
  }
  const passwordHash = await hashAdminPassword(trimmedUser, newPassword);
  const record: StoredCredential = {
    username: trimmedUser,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(ADMIN_CRED_STORAGE_KEY, JSON.stringify(record));
  }
  if (typeof sessionStorage !== 'undefined') {
    const session: AdminSession = {
      username: trimmedUser,
      loggedInAt: new Date().toISOString(),
    };
    sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  }
}

export function resetAdminCredentials(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(ADMIN_CRED_STORAGE_KEY);
}
