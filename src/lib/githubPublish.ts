import type { MineralDataset, SyncSettings } from '../types/mineral';

export interface PublishResult {
  commitSha: string;
  commitUrl: string;
  actionsUrl: string;
  publicUrl: string;
}

function sanitizeGitHubError(message: string): string {
  return message.replace(/(ghp_|github_pat_|gho_|ghu_)[A-Za-z0-9_]{12,}/g, '[REDACTED_TOKEN]');
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function ghFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const json = (await res.json()) as { message?: string };
      if (json.message) detail = `${json.message} (HTTP ${res.status})`;
    } catch {
      // ignore parse failure
    }
    throw new Error(`GitHub API エラー: ${sanitizeGitHubError(detail)}`);
  }

  return (await res.json()) as T;
}

/**
 * GitHub Git Data API 経由で public/data/minerals.json を更新コミットする（2MB超JSONに対応）。
 * 完了後、GitHub Actions（deploy-pages.yml）が新規サムネイル取得＋再ビルド＋本番公開を自動実行する。
 */
export async function publishDatasetToGitHub(
  dataset: MineralDataset,
  settings: Pick<SyncSettings, 'githubOwner' | 'githubRepo' | 'githubBranch' | 'githubToken'>,
  commitMessage?: string,
  onProgress?: (message: string) => void
): Promise<PublishResult> {
  const owner = settings.githubOwner.trim();
  const repo = settings.githubRepo.trim();
  const branch = settings.githubBranch.trim() || 'main';
  const token = settings.githubToken.trim();

  if (!token) {
    throw new Error('NO_GITHUB_TOKEN');
  }
  if (!owner || !repo) {
    throw new Error('GitHub のオーナー名とリポジトリ名を設定してください。');
  }

  const base = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  onProgress?.('本番リポジトリの最新状態を取得しています...');
  const ref = await ghFetch<{ object: { sha: string } }>(
    `${base}/git/ref/heads/${encodeURIComponent(branch)}`,
    token
  );
  const baseCommitSha = ref.object.sha;

  const baseCommit = await ghFetch<{ tree: { sha: string } }>(
    `${base}/git/commits/${baseCommitSha}`,
    token
  );
  const baseTreeSha = baseCommit.tree.sha;

  onProgress?.(`公開用データ（${dataset.specimens.length}件）をアップロードしています...`);
  const payloadDataset: MineralDataset = {
    ...dataset,
    lastSyncedAt: dataset.lastSyncedAt || new Date().toISOString(),
  };
  const jsonText = JSON.stringify(payloadDataset, null, 2);
  const blob = await ghFetch<{ sha: string }>(`${base}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({
      content: utf8ToBase64(jsonText),
      encoding: 'base64',
    }),
  });

  onProgress?.('新しいコミットを作成しています...');
  const tree = await ghFetch<{ sha: string }>(`${base}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: [
        {
          path: 'public/data/minerals.json',
          mode: '100644',
          type: 'blob',
          sha: blob.sha,
        },
      ],
    }),
  });

  const message =
    commitMessage ||
    `Publish minerals dataset (${dataset.specimens.length} specimens) from admin console`;
  const commit = await ghFetch<{ sha: string }>(`${base}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [baseCommitSha],
    }),
  });

  onProgress?.('一般公開サイトへの自動デプロイを開始しています...');
  await ghFetch(`${base}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: commit.sha,
      force: false,
    }),
  });

  return {
    commitSha: commit.sha,
    commitUrl: `https://github.com/${owner}/${repo}/commit/${commit.sha}`,
    actionsUrl: `https://github.com/${owner}/${repo}/actions`,
    publicUrl: `https://${owner.toLowerCase()}.github.io/${repo}/`,
  };
}
