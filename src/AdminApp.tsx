import { Sparkles, UploadCloud, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminLoginScreen } from './components/AdminLoginScreen';
import { ControlBar } from './components/ControlBar';
import { HeaderBar } from './components/HeaderBar';
import { MineGalleryDrawer } from './components/MineGalleryDrawer';
import { PublishConfirmModal } from './components/PublishConfirmModal';
import { SyncSettingsModal } from './components/SyncSettingsModal';
import { WorldMapCanvas } from './components/WorldMapCanvas';
import { isAdminLoggedIn, logoutAdmin } from './lib/adminAuth';
import {
  aggregateByCountry,
  filterSpecimens,
  getAllMines,
  getAvailableMineralTypes,
} from './lib/aggregator';
import { loadPublishedDataset } from './lib/assetPath';
import { publishDatasetToGitHub, type PublishResult } from './lib/githubPublish';
import {
  clearLastImportState,
  diffDatasets,
  getSpecimenKey,
  LAST_IMPORT_FILTER_VALUE,
  loadLastImportKeys,
  loadLastImportMeta,
  saveLastImportState,
  type LastImportMeta,
} from './lib/importDiff';
import {
  clearSavedDataset,
  DEFAULT_SYNC_SETTINGS,
  exportDatasetAsJson,
  importDatasetFromFile,
  loadSavedDataset,
  loadSavedSettings,
  saveDataset,
  saveSettings,
  syncInstagramData,
} from './lib/instagramSync';
import type { MineralDataset, SyncProgress, SyncSettings, ViewMode } from './types/mineral';

const INITIAL_DATASET: MineralDataset = {
  account: 'pk_mineral_collection',
  lastSyncedAt: '',
  totalFetchedPosts: 0,
  skippedPosts: 0,
  syncSource: 'cli',
  specimens: [],
};

export function AdminApp() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => isAdminLoggedIn());
  const [publishedDataset, setPublishedDataset] = useState<MineralDataset | null>(null);
  const [dataset, setDataset] = useState<MineralDataset>(INITIAL_DATASET);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [settings, setSettings] = useState<SyncSettings>(() => loadSavedSettings());
  const [viewMode, setViewMode] = useState<ViewMode>('world');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('');
  const [selectedMineKey, setSelectedMineKey] = useState<string>('');
  const [mineralFilter, setMineralFilter] = useState<string>('');
  const [lastImportKeys, setLastImportKeys] = useState<Set<string>>(
    () => new Set(loadLastImportKeys())
  );
  const [lastImportMeta, setLastImportMeta] = useState<LastImportMeta | null>(
    () => loadLastImportMeta()
  );
  const [syncProgress, setSyncProgress] = useState<SyncProgress>({ phase: 'idle', message: '' });
  const [banner, setBanner] = useState<{ kind: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<string | undefined>(undefined);

  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState('');
  const [publishError, setPublishError] = useState('');
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);

  // ログイン後に本番公開データ (../data/minerals.json) と下書きデータを読み込み
  useEffect(() => {
    if (!authenticated) return;

    let cancelled = false;
    setIsLoadingInitial(true);

    loadPublishedDataset('../')
      .then((published) => {
        if (cancelled) return;
        setPublishedDataset(published);
        const savedDraft = loadSavedDataset();
        if (savedDraft && savedDraft.specimens.length > 0) {
          setDataset(savedDraft);
        } else {
          setDataset(published);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setBanner({
          kind: 'error',
          text: err instanceof Error ? err.message : '公開データの読み込みに失敗しました。',
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoadingInitial(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const diff = useMemo(
    () =>
      publishedDataset
        ? diffDatasets(publishedDataset, dataset)
        : { addedSpecimens: [], updatedCount: 0, removedCount: 0, hasChanges: false },
    [publishedDataset, dataset]
  );

  const pendingPublishCount =
    diff.addedSpecimens.length + diff.updatedCount + diff.removedCount;

  const mineralOptions = useMemo(
    () => getAvailableMineralTypes(dataset.specimens),
    [dataset.specimens]
  );

  const filteredSpecimens = useMemo(
    () => filterSpecimens(dataset.specimens, mineralFilter, lastImportKeys),
    [dataset.specimens, mineralFilter, lastImportKeys]
  );

  const countryGroups = useMemo(
    () => aggregateByCountry(filteredSpecimens),
    [filteredSpecimens]
  );

  const totalCountries = useMemo(
    () => aggregateByCountry(dataset.specimens).length,
    [dataset.specimens]
  );

  const mineOptions = useMemo(
    () => getAllMines(filteredSpecimens),
    [filteredSpecimens]
  );

  const selectedCountry = useMemo(
    () => countryGroups.find((c) => c.countryCode === selectedCountryCode) ?? null,
    [countryGroups, selectedCountryCode]
  );

  const selectedMine = useMemo(
    () => mineOptions.find((m) => m.mineKey === selectedMineKey) ?? null,
    [mineOptions, selectedMineKey]
  );

  useEffect(() => {
    if (viewMode === 'mine' && selectedMineKey && !selectedMine) {
      setSelectedMineKey('');
      setViewMode(selectedCountry ? 'country' : 'world');
    } else if (viewMode !== 'world' && selectedCountryCode && !selectedCountry) {
      setSelectedCountryCode('');
      setSelectedMineKey('');
      setViewMode('world');
    }
  }, [viewMode, selectedCountryCode, selectedCountry, selectedMineKey, selectedMine]);

  const handleSelectCountry = useCallback((countryCode: string) => {
    if (!countryCode) {
      setSelectedCountryCode('');
      setSelectedMineKey('');
      setViewMode('world');
      return;
    }
    setSelectedCountryCode(countryCode);
    setSelectedMineKey('');
    setViewMode('country');
  }, []);

  const handleSelectMine = useCallback(
    (mineKey: string) => {
      if (!mineKey) {
        setSelectedMineKey('');
        setViewMode(selectedCountryCode ? 'country' : 'world');
        return;
      }
      const targetMine = mineOptions.find((m) => m.mineKey === mineKey);
      if (!targetMine) return;
      setSelectedCountryCode(targetMine.countryCode);
      setSelectedMineKey(targetMine.mineKey);
      setViewMode('mine');
    },
    [mineOptions, selectedCountryCode]
  );

  const handleBackToWorld = useCallback(() => {
    setSelectedCountryCode('');
    setSelectedMineKey('');
    setViewMode('world');
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setSelectedMineKey('');
    setViewMode(selectedCountryCode ? 'country' : 'world');
  }, [selectedCountryCode]);

  const recordImportedDiff = useCallback(
    (
      previousDataset: MineralDataset,
      nextDataset: MineralDataset,
      source: LastImportMeta['source']
    ) => {
      // 前回取り込み前（または本番公開中）に存在しなかった標本を「今回取り込んだもの」として記憶
      const baseKeys = new Set<string>(previousDataset.specimens.map(getSpecimenKey));
      const addedKeys = nextDataset.specimens
        .map(getSpecimenKey)
        .filter((key) => !baseKeys.has(key));

      const meta: LastImportMeta = {
        importedAt: new Date().toISOString(),
        addedCount: addedKeys.length,
        totalFetched: nextDataset.totalFetchedPosts,
        skippedCount: nextDataset.skippedPosts,
        source,
      };
      setLastImportKeys(new Set(addedKeys));
      setLastImportMeta(meta);
      saveLastImportState(addedKeys, meta);
      return addedKeys.length;
    },
    []
  );

  const runSync = useCallback(
    async (activeSettings: SyncSettings) => {
      setSyncProgress({ phase: 'fetching', message: '最新投稿を確認しています...' });
      setBanner({ kind: 'info', text: 'Instagramから最新情報を取り込んでいます...' });
      try {
        const previousSnapshot = dataset;
        const nextDataset = await syncInstagramData(activeSettings, dataset, (progress) => {
          setSyncProgress(progress);
          setBanner({ kind: 'info', text: progress.message });
        });
        saveDataset(nextDataset);
        setDataset(nextDataset);
        const addedCount = recordImportedDiff(
          previousSnapshot,
          nextDataset,
          nextDataset.syncSource === 'vercel_api' ? 'vercel_api' : 'graph_api'
        );
        setSettingsNotice(undefined);
        setIsSettingsOpen(false);
        setBanner({
          kind: 'success',
          text:
            addedCount > 0
              ? `取り込み完了: 新規 ${addedCount}件を追加しました（合計 ${nextDataset.specimens.length}件）。確認後「本番反映」で一般サイトへ公開できます。`
              : `取り込み完了: 新規追加はありませんでした（合計 ${nextDataset.specimens.length}件）。`,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : '取り込みに失敗しました。';
        setSyncProgress({ phase: 'error', message });
        if (message === 'NO_TOKEN_CONFIGURED') {
          setBanner(null);
          setSettingsNotice(
            'Instagram Graph API のアクセストークンが未設定です。トークンを入力してから取り込んでください。'
          );
          setIsSettingsOpen(true);
        } else {
          setBanner({ kind: 'error', text: `取り込みに失敗しました: ${message}` });
        }
      }
    },
    [dataset, recordImportedDiff]
  );

  const handleSaveOnly = (nextSettings: SyncSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
    setSettingsNotice(undefined);
    setIsSettingsOpen(false);
    setBanner({ kind: 'success', text: '管理者設定を保存しました。' });
  };

  const handleSaveAndSync = (nextSettings: SyncSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
    void runSync(nextSettings);
  };

  const handleImportJson = async (file: File) => {
    try {
      const baseSnapshot = publishedDataset || dataset;
      const imported = await importDatasetFromFile(file);
      setDataset(imported);
      const addedCount = recordImportedDiff(baseSnapshot, imported, 'import');
      setMineralFilter('');
      handleBackToWorld();
      setIsSettingsOpen(false);
      setBanner({
        kind: 'success',
        text: `JSONを読み込みました（今回新規 ${addedCount}件 / 合計 ${imported.specimens.length}件）。確認後「本番反映」で一般サイトへ公開できます。`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'JSONファイルの読み込みに失敗しました。',
      });
    }
  };

  const handleResetToPublished = async () => {
    try {
      clearSavedDataset();
      clearLastImportState();
      setLastImportKeys(new Set());
      setLastImportMeta(null);
      const published = await loadPublishedDataset('../');
      setPublishedDataset(published);
      setDataset(published);
      setMineralFilter('');
      handleBackToWorld();
      setIsSettingsOpen(false);
      setBanner({ kind: 'success', text: '下書きを破棄し、本番公開中のデータに戻しました。' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : '本番データの復元に失敗しました。',
      });
    }
  };

  const handleOpenPublish = () => {
    setPublishError('');
    setPublishMessage('');
    setPublishResult(null);
    setIsPublishOpen(true);
  };

  const handleConfirmPublish = async () => {
    setPublishError('');
    setIsPublishing(true);
    try {
      const result = await publishDatasetToGitHub(
        dataset,
        settings,
        `Publish minerals dataset (${dataset.specimens.length} specimens / +${diff.addedSpecimens.length} new)`,
        (msg) => setPublishMessage(msg)
      );
      setPublishResult(result);
      setPublishedDataset(dataset);
      setBanner({
        kind: 'success',
        text: '一般サイトへの本番反映を開始しました。約1〜2分後に公開サイトへ反映されます。',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '本番反映に失敗しました。';
      if (msg === 'NO_GITHUB_TOKEN') {
        setPublishError('GitHub トークン（PAT）が未設定です。設定画面から登録してください。');
      } else {
        setPublishError(msg);
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setAuthenticated(false);
    setBanner(null);
    setIsSettingsOpen(false);
    setIsPublishOpen(false);
  };

  if (!authenticated) {
    return <AdminLoginScreen onSuccess={() => setAuthenticated(true)} />;
  }

  const isSyncing =
    syncProgress.phase === 'fetching' ||
    syncProgress.phase === 'parsing' ||
    syncProgress.phase === 'geocoding';

  const lastImportCount = dataset.specimens.filter((s) =>
    lastImportKeys.has(getSpecimenKey(s))
  ).length;

  return (
    <div className="app-shell">
      <HeaderBar
        mode="admin"
        lastSyncedAt={dataset.lastSyncedAt}
        totalSpecimens={dataset.specimens.length}
        countryCount={totalCountries}
        syncSource={dataset.syncSource}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        pendingPublishCount={pendingPublishCount}
        onSyncClick={() => void runSync(settings)}
        onPublishClick={handleOpenPublish}
        onOpenSettings={() => {
          setSettingsNotice(undefined);
          setIsSettingsOpen(true);
        }}
        onLogout={handleLogout}
      />

      <ControlBar
        isAdmin
        lastImportCount={lastImportCount}
        mineralOptions={mineralOptions}
        mineralFilter={mineralFilter}
        onMineralFilterChange={setMineralFilter}
        onClearMineralFilter={() => setMineralFilter('')}
        countryOptions={countryGroups}
        selectedCountryCode={selectedCountryCode}
        onSelectCountry={handleSelectCountry}
        mineOptions={mineOptions}
        selectedMineKey={selectedMineKey}
        onSelectMine={handleSelectMine}
        filteredCount={filteredSpecimens.length}
        totalCount={dataset.specimens.length}
      />

      {lastImportMeta && lastImportCount > 0 && (
        <div className="import-summary-bar" role="status">
          <div className="import-summary-text">
            <Sparkles size={14} />
            <span>
              今回取り込んだ標本: <strong>{lastImportCount}件</strong>（地図上に NEW 表示）
              {pendingPublishCount > 0 && ' ・ 未反映の変更あり'}
            </span>
          </div>
          <div className="import-summary-actions">
            <button
              type="button"
              className="summary-action-btn"
              onClick={() => {
                setMineralFilter(LAST_IMPORT_FILTER_VALUE);
                handleBackToWorld();
              }}
            >
              今回取込のみ表示
            </button>
            <button
              type="button"
              className="summary-action-btn is-publish"
              onClick={handleOpenPublish}
            >
              <UploadCloud size={13} />
              <span>本番反映へ進む</span>
            </button>
          </div>
        </div>
      )}

      <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0, display: 'flex' }}>
        {banner && (
          <div className={`status-banner is-${banner.kind}`} role="status">
            <span>{banner.text}</span>
            <button
              type="button"
              className="status-banner-close"
              onClick={() => setBanner(null)}
              aria-label="通知を閉じる"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <WorldMapCanvas
          viewMode={viewMode}
          countries={countryGroups}
          selectedCountry={selectedCountry}
          selectedMine={selectedMine}
          mineralFilter={mineralFilter}
          highlightedKeys={lastImportKeys}
          isLoading={isLoadingInitial}
          onSelectCountry={handleSelectCountry}
          onSelectMine={handleSelectMine}
          onBackToWorld={handleBackToWorld}
          onClearMineralFilter={() => setMineralFilter('')}
        />

        {viewMode === 'mine' && selectedMine && (
          <MineGalleryDrawer
            mine={selectedMine}
            assetBasePrefix="../"
            highlightedKeys={lastImportKeys}
            onClose={handleCloseDrawer}
          />
        )}
      </div>

      <SyncSettingsModal
        key={isSettingsOpen ? 'open' : 'closed'}
        isOpen={isSettingsOpen}
        noticeMessage={settingsNotice}
        settings={settings ?? DEFAULT_SYNC_SETTINGS}
        dataset={dataset}
        isSyncing={isSyncing}
        onClose={() => setIsSettingsOpen(false)}
        onSaveOnly={handleSaveOnly}
        onSaveAndSync={handleSaveAndSync}
        onExportJson={() => exportDatasetAsJson(dataset)}
        onImportJson={(file) => void handleImportJson(file)}
        onResetToPublished={() => void handleResetToPublished()}
      />

      <PublishConfirmModal
        isOpen={isPublishOpen}
        publishedDataset={publishedDataset}
        draftDataset={dataset}
        diff={diff}
        hasGitHubToken={Boolean(settings.githubToken.trim())}
        isPublishing={isPublishing}
        publishMessage={publishMessage}
        publishError={publishError}
        publishResult={publishResult}
        onClose={() => setIsPublishOpen(false)}
        onConfirmPublish={() => void handleConfirmPublish()}
        onOpenSettings={() => {
          setIsPublishOpen(false);
          setSettingsNotice('一般サイトへの1クリック本番反映には GitHub トークン（PAT）の登録が必要です。');
          setIsSettingsOpen(true);
        }}
        onExportJson={() => exportDatasetAsJson(dataset)}
      />
    </div>
  );
}

export default AdminApp;
