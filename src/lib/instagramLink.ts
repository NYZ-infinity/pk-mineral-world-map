export interface ParsedInstagramLink {
  shortcode: string;
  mediaKind: 'reel' | 'p' | 'profile';
  canonicalUrl: string;
}

export interface InstagramLinkBehavior {
  href: string;
  target?: '_blank';
  rel?: string;
  platform: 'android' | 'ios' | 'desktop';
  openLabel: string;
}

const SHORTCODE_REGEX = /instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i;

export function normalizeInstagramUrl(permalink?: string): ParsedInstagramLink {
  const fallback: ParsedInstagramLink = {
    shortcode: '',
    mediaKind: 'profile',
    canonicalUrl: 'https://www.instagram.com/pk_mineral_collection/',
  };
  if (!permalink) return fallback;

  const match = permalink.match(SHORTCODE_REGEX);
  if (!match) {
    if (/^https?:\/\/(www\.)?instagram\.com\//i.test(permalink.trim())) {
      return {
        shortcode: '',
        mediaKind: 'profile',
        canonicalUrl: permalink.trim(),
      };
    }
    return fallback;
  }

  const rawKind = match[1].toLowerCase();
  const shortcode = match[2];
  const mediaKind: 'reel' | 'p' = rawKind === 'p' ? 'p' : 'reel';
  const canonicalUrl = `https://www.instagram.com/${mediaKind}/${shortcode}/`;

  return { shortcode, mediaKind, canonicalUrl };
}

export function detectPlatform(userAgent?: string): 'android' | 'ios' | 'desktop' {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  // iPadOS 13+ は Macintosh を名乗ることがあるためタッチ対応で補助判定
  if (
    typeof navigator !== 'undefined' &&
    userAgent === undefined &&
    /Macintosh/i.test(ua) &&
    navigator.maxTouchPoints > 1
  ) {
    return 'ios';
  }
  return 'desktop';
}

export function getInstagramLinkBehavior(
  permalink: string,
  userAgent?: string
): InstagramLinkBehavior {
  const parsed = normalizeInstagramUrl(permalink);
  const platform = detectPlatform(userAgent);

  if (parsed.mediaKind === 'profile' || !parsed.shortcode) {
    return {
      href: parsed.canonicalUrl,
      target: platform === 'desktop' ? '_blank' : undefined,
      rel: platform === 'desktop' ? 'noopener noreferrer' : undefined,
      platform,
      openLabel: 'Instagramアカウントを開く',
    };
  }

  if (platform === 'android') {
    const intentUrl =
      `intent://www.instagram.com/${parsed.mediaKind}/${parsed.shortcode}/` +
      `#Intent;package=com.instagram.android;scheme=https;` +
      `S.browser_fallback_url=${encodeURIComponent(parsed.canonicalUrl)};end`;
    return {
      href: intentUrl,
      platform: 'android',
      openLabel: 'Instagramアプリでリールを開く',
    };
  }

  if (platform === 'ios') {
    // Universal Links を機能させるため target="_blank" は付与しない
    return {
      href: parsed.canonicalUrl,
      platform: 'ios',
      openLabel: 'Instagramアプリでリールを開く',
    };
  }

  return {
    href: parsed.canonicalUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    platform: 'desktop',
    openLabel: 'Instagramのリールをブラウザで開く',
  };
}
