interface IgAccountRef {
  id?: string;
  username?: string;
}

interface PageNode {
  id?: string;
  name?: string;
  instagram_business_account?: IgAccountRef;
}

interface GraphErrorBody {
  message?: string;
  code?: number;
  type?: string;
}

interface AccountsResponse {
  data?: PageNode[];
  error?: GraphErrorBody;
}

interface MeResponse {
  id?: string;
  name?: string;
  instagram_business_account?: IgAccountRef;
  error?: GraphErrorBody;
}

function sanitizeMessage(message: string): string {
  // 万一エラーメッセージにアクセストークンが混入しても隠蔽する
  return message.replace(/(EAA|IG)[A-Za-z0-9_-]{20,}/g, '[REDACTED_TOKEN]');
}

export async function resolveFacebookIgUserId(
  token: string,
  preferredUsername = 'pk_mineral_collection'
): Promise<string> {
  const trimmedToken = token.trim();
  if (!trimmedToken) {
    throw new Error('アクセストークンが未設定です。');
  }

  let firstError = '';

  // 1. /me/accounts から紐づく Instagram ビジネス/クリエイターアカウントを探索
  try {
    const accountsUrl = `https://graph.facebook.com/v22.0/me/accounts?fields=id,name,instagram_business_account{id,username}&limit=50&access_token=${encodeURIComponent(trimmedToken)}`;
    const res = await fetch(accountsUrl);
    const json = (await res.json()) as AccountsResponse;

    if (res.ok && !json.error && Array.isArray(json.data)) {
      const candidates = json.data
        .map((page) => page.instagram_business_account)
        .filter((acc): acc is IgAccountRef & { id: string } => Boolean(acc?.id));

      if (candidates.length > 0) {
        const preferred = candidates.find(
          (acc) => acc.username?.toLowerCase() === preferredUsername.toLowerCase()
        );
        return (preferred ?? candidates[0]).id;
      }
    } else if (json.error?.message) {
      firstError = sanitizeMessage(json.error.message);
    }
  } catch (err) {
    firstError = err instanceof Error ? sanitizeMessage(err.message) : '';
  }

  // 2. Pageアクセストークン直接発行ケース向けに /me を試行
  try {
    const meUrl = `https://graph.facebook.com/v22.0/me?fields=id,name,instagram_business_account{id,username}&access_token=${encodeURIComponent(trimmedToken)}`;
    const res = await fetch(meUrl);
    const json = (await res.json()) as MeResponse;

    if (res.ok && !json.error) {
      if (json.instagram_business_account?.id) {
        return json.instagram_business_account.id;
      }
      throw new Error(
        'トークンに紐づく Instagram ビジネス／クリエイターアカウントが見つかりませんでした。Facebookページとの連携と権限（instagram_basic, pages_show_list）を確認してください。'
      );
    }

    if (json.error?.message) {
      throw new Error(`Meta Graph API エラー: ${sanitizeMessage(json.error.message)}`);
    }
  } catch (err) {
    if (err instanceof Error && (err.message.includes('Meta Graph API') || err.message.includes('見つかりませんでした'))) {
      throw err;
    }
  }

  if (firstError) {
    throw new Error(`IGユーザーIDの自動取得に失敗しました: ${firstError}`);
  }
  throw new Error(
    'IGユーザーIDの自動取得に失敗しました。トークンの有効性または IGユーザーID の手動指定を確認してください。'
  );
}
