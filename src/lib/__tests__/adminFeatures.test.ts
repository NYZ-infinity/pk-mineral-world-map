import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MineralDataset, SpecimenRecord } from '../../types/mineral';
import {
  isAdminLoggedIn,
  logoutAdmin,
  resetAdminCredentials,
  updateAdminCredentials,
  verifyAdminLogin,
} from '../adminAuth';
import { filterSpecimens } from '../aggregator';
import { resolveAssetUrl } from '../assetPath';
import { publishDatasetToGitHub } from '../githubPublish';
import { diffDatasets, LAST_IMPORT_FILTER_VALUE } from '../importDiff';

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function makeSpecimen(id: string, shortcode: string, name: string): SpecimenRecord {
  return {
    id,
    shortcode,
    permalink: `https://www.instagram.com/reel/${shortcode}/`,
    caption: '',
    timestamp: '2026-12-30T00:00:00.000Z',
    mineralNameJa: name,
    mineralNameEn: name,
    mineralTypes: ['フローライト（蛍石）'],
    localityJa: '',
    localityEn: '',
    countryCode: 'CN',
    countryNameJa: '中国',
    countryNameEn: 'China',
    regionName: '湖南省',
    mineKey: 'cn:yaogangxian_mine',
    mineNameJa: '瑤崗仙鉱山',
    mineNameEn: 'Yaogangxian Mine',
    lat: 25.6761,
    lng: 113.2842,
    geocodeSource: 'dictionary',
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('adminAuth', () => {
  it('初期ID/パスワードで認証でき、誤パスワードを拒否し、変更後も動作する', async () => {
    vi.stubGlobal('localStorage', makeMemoryStorage());
    vi.stubGlobal('sessionStorage', makeMemoryStorage());

    expect(isAdminLoggedIn()).toBe(false);
    expect(await verifyAdminLogin('pk_admin', 'wrong-pass')).toBe(false);
    expect(isAdminLoggedIn()).toBe(false);

    expect(await verifyAdminLogin('pk_admin', 'PKM-admin-2026!')).toBe(true);
    expect(isAdminLoggedIn()).toBe(true);

    logoutAdmin();
    expect(isAdminLoggedIn()).toBe(false);

    await updateAdminCredentials('owner_pk', 'NewSecret#99');
    expect(await verifyAdminLogin('pk_admin', 'PKM-admin-2026!')).toBe(false);
    expect(await verifyAdminLogin('owner_pk', 'NewSecret#99')).toBe(true);

    resetAdminCredentials();
    logoutAdmin();
    expect(await verifyAdminLogin('pk_admin', 'PKM-admin-2026!')).toBe(true);
  });
});

describe('assetPath', () => {
  it('public / admin の階層に応じて相対サムネイルパスを変換する', () => {
    expect(resolveAssetUrl('./thumbnails/ABC.jpg', './')).toBe('./thumbnails/ABC.jpg');
    expect(resolveAssetUrl('./thumbnails/ABC.jpg', '../')).toBe('../thumbnails/ABC.jpg');
    expect(resolveAssetUrl('https://cdn.example.com/a.jpg', '../')).toBe('https://cdn.example.com/a.jpg');
    expect(resolveAssetUrl(undefined, '../')).toBeUndefined();
  });
});

describe('importDiff & LAST_IMPORT filter', () => {
  it('本番と下書きの差分を抽出し、今回取り込んだもので絞り込み・解除できる', () => {
    const published: MineralDataset = {
      account: 'pk_mineral_collection',
      lastSyncedAt: '2026-12-29T00:00:00.000Z',
      totalFetchedPosts: 1,
      skippedPosts: 0,
      syncSource: 'cli',
      specimens: [makeSpecimen('1', 'OLD1', '既存標本')],
    };
    const draft: MineralDataset = {
      ...published,
      totalFetchedPosts: 2,
      specimens: [
        makeSpecimen('1', 'OLD1', '既存標本'),
        makeSpecimen('2', 'NEW1', '新規標本1'),
        makeSpecimen('3', 'NEW2', '新規標本2'),
      ],
    };

    const diff = diffDatasets(published, draft);
    expect(diff.addedSpecimens.map((s) => s.shortcode)).toEqual(['NEW1', 'NEW2']);
    expect(diff.hasChanges).toBe(true);

    const lastKeys = new Set(diff.addedSpecimens.map((s) => s.shortcode));
    expect(filterSpecimens(draft.specimens, LAST_IMPORT_FILTER_VALUE, lastKeys)).toHaveLength(2);
    expect(filterSpecimens(draft.specimens, '', lastKeys)).toHaveLength(3);
  });
});

describe('publishDatasetToGitHub', () => {
  it('Git Data API の6ステップでUTF-8データを安全にコミットする', async () => {
    const calls: Array<{ url: string; method: string }> = [];
    const mockFetch = vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method || 'GET';
      calls.push({ url, method });
      if (url.includes('/git/ref/heads/')) {
        return new Response(JSON.stringify({ object: { sha: 'base-commit-sha' } }), { status: 200 });
      }
      if (url.includes('/git/commits/base-commit-sha')) {
        return new Response(JSON.stringify({ tree: { sha: 'base-tree-sha' } }), { status: 200 });
      }
      if (url.includes('/git/blobs')) {
        return new Response(JSON.stringify({ sha: 'new-blob-sha' }), { status: 201 });
      }
      if (url.includes('/git/trees')) {
        return new Response(JSON.stringify({ sha: 'new-tree-sha' }), { status: 201 });
      }
      if (url.endsWith('/git/commits')) {
        return new Response(JSON.stringify({ sha: 'new-commit-sha' }), { status: 201 });
      }
      if (method === 'PATCH') {
        return new Response(JSON.stringify({ object: { sha: 'new-commit-sha' } }), { status: 200 });
      }
      return new Response('{}', { status: 404 });
    });
    vi.stubGlobal('fetch', mockFetch);

    const dataset: MineralDataset = {
      account: 'pk_mineral_collection',
      lastSyncedAt: '2026-12-30T00:00:00.000Z',
      totalFetchedPosts: 1,
      skippedPosts: 0,
      syncSource: 'graph_api',
      specimens: [makeSpecimen('1', 'JP01', '日本語鉱物テスト')],
    };

    const result = await publishDatasetToGitHub(dataset, {
      githubOwner: 'NYZ-infinity',
      githubRepo: 'pk-mineral-world-map',
      githubBranch: 'main',
      githubToken: 'github_pat_dummy123456789',
    });

    expect(calls.map((c) => c.method)).toEqual(['GET', 'GET', 'POST', 'POST', 'POST', 'PATCH']);
    expect(result.commitSha).toBe('new-commit-sha');
    expect(result.publicUrl).toBe('https://nyz-infinity.github.io/pk-mineral-world-map/');
  });
});
