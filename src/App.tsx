import { X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ControlBar } from './components/ControlBar';
import { HeaderBar } from './components/HeaderBar';
import { MineGalleryDrawer } from './components/MineGalleryDrawer';
import { SyncSettingsModal } from './components/SyncSettingsModal';
import { WorldMapCanvas } from './components/WorldMapCanvas';
import {
  aggregateByCountry,
  filterSpecimens,
  getAllMines,
  getAvailableMineralTypes,
} from './lib/aggregator';
import {
  clearSavedDataset,
  DEFAULT_SYNC_SETTINGS,
  exportDatasetAsJson,
  importDatasetFromFile,
  loadSavedDataset,
  loadSavedSettings,
  loadSeedDataset,
  saveSettings,
  syncInstagramData,
} from './lib/instagramSync';
import type { MineralDataset, SyncProgress, SyncSettings, ViewMode } from './types/mineral';

const INITIAL_DATASET: MineralDataset = {
  account: 'pk_mineral_collection',
  lastSyncedAt: '',
  totalFetchedPosts: 0,
  skippedPosts: 0,
  syncSource: 'seed',
  specimens: [],
};

export function App() {
  const [dataset, setDataset] = useState<MineralDataset>(INITIAL_DATASET);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [settings, setSettings] = useState<SyncSettings>(() => loadSavedSettings());
  const [viewMode, setViewMode] = useState<ViewMode>('world');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('');
  const [selectedMineKey, setSelectedMineKey] = useState<string>('');
  const [mineralFilter, setMineralFilter] = useState<string>('');
  const [syncProgress, setSyncProgress] = useState<SyncProgress>({ phase: 'idle', message: '' });
  const [banner, setBanner] = useState<{ kind: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<string | undefined>(undefined);

  // 初期データ復元（localStorage 優先、なければ ./data/minerals.json）
  useEffect(() => {
    const saved = loadSavedDataset();
    if (saved && saved.specimens.length > 0) {
      setDataset(saved);
      setIsLoadingInitial(false);
      return;
    }

    loadSeedDataset()
      .then((seed) => {
        setDataset(seed);
      })
      .catch((err) => {
        setBanner({
          kind: 'error',
          text: err instanceof Error ? err.message : '初期データの読み込みに失敗しました。',
        });
      })
      .finally(() => {
        setIsLoadingInitial(false);
      });
  }, []);

  const mineralOptions = useMemo(
    () => getAvailableMineralTypes(dataset.specimens),
    [dataset.specimens]
  );

  const filteredSpecimens = useMemo(
    () => filterSpecimens(dataset.specimens, mineralFilter),
    [dataset.specimens, mineralFilter]
  );

  const countryGroups = useMemo(
    () => aggregateByCountry(filteredSpecimens),
    [filteredSpecimens]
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

  // フィルタ変更時に現在選択中の国・鉱山が消えた場合は安全に調整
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

  const runSync = useCallback(
    async (activeSettings: SyncSettings) => {
      setSyncProgress({ phase: 'fetching', message: '最新投稿を確認しています...' });
      setBanner({ kind: 'info', text: 'Instagramから最新情報を取り込んでいます...' });
      try {
        const nextDataset = await syncInstagramData(activeSettings, dataset, (progress) => {
          setSyncProgress(progress);
          setBanner({ kind: 'info', text: progress.message });
        });
        setDataset(nextDataset);
        setSettingsNotice(undefined);
        setIsSettingsOpen(false);
        setBanner({
          kind: 'success',
          text: `取り込みが完了しました（登録鉱物: ${nextDataset.specimens.length}件）。`,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : '取り込みに失敗しました。';
        setSyncProgress({ phase: 'error', message });
        if (message === 'NO_TOKEN_CONFIGURED') {
          setBanner(null);
          setSettingsNotice(
            'Instagram Graph API のアクセストークンが未設定です。トークンを入力するか、サーバー環境変数（INSTAGRAM_ACCESS_TOKEN）を設定してから取り込んでください。'
          );
          setIsSettingsOpen(true);
        } else {
          setBanner({ kind: 'error', text: `取り込みに失敗しました: ${message}` });
        }
      }
    },
    [dataset]
  );

  const handleSaveOnly = (nextSettings: SyncSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
    setSettingsNotice(undefined);
    setIsSettingsOpen(false);
    setBanner({ kind: 'success', text: '連携設定を保存しました。' });
  };

  const handleSaveAndSync = (nextSettings: SyncSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
    void runSync(nextSettings);
  };

  const handleImportJson = async (file: File) => {
    try {
      const imported = await importDatasetFromFile(file);
      setDataset(imported);
      setMineralFilter('');
      handleBackToWorld();
      setIsSettingsOpen(false);
      setBanner({
        kind: 'success',
        text: `JSONファイルを読み込みました（登録鉱物: ${imported.specimens.length}件）。`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'JSONファイルの読み込みに失敗しました。',
      });
    }
  };

  const handleResetToSeed = async () => {
    try {
      clearSavedDataset();
      const seed = await loadSeedDataset();
      setDataset(seed);
      setMineralFilter('');
      handleBackToWorld();
      setIsSettingsOpen(false);
      setBanner({ kind: 'success', text: '初期データに戻しました。' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : '初期データの復元に失敗しました。',
      });
    }
  };

  const isSyncing =
    syncProgress.phase === 'fetching' ||
    syncProgress.phase === 'parsing' ||
    syncProgress.phase === 'geocoding';

  return (
    <div className="app-shell">
      <HeaderBar
        lastSyncedAt={dataset.lastSyncedAt}
        totalSpecimens={dataset.specimens.length}
        countryCount={aggregateByCountry(dataset.specimens).length}
        syncSource={dataset.syncSource}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        onSyncClick={() => void runSync(settings)}
        onOpenSettings={() => {
          setSettingsNotice(undefined);
          setIsSettingsOpen(true);
        }}
      />

      <ControlBar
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
          isLoading={isLoadingInitial}
          onSelectCountry={handleSelectCountry}
          onSelectMine={handleSelectMine}
          onBackToWorld={handleBackToWorld}
          onClearMineralFilter={() => setMineralFilter('')}
        />

        {viewMode === 'mine' && selectedMine && (
          <MineGalleryDrawer mine={selectedMine} onClose={handleCloseDrawer} />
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
        onResetToSeed={() => void handleResetToSeed()}
      />
    </div>
  );
}

export default App;
