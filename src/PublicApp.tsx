import { X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ControlBar } from './components/ControlBar';
import { HeaderBar } from './components/HeaderBar';
import { MineGalleryDrawer } from './components/MineGalleryDrawer';
import { WorldMapCanvas } from './components/WorldMapCanvas';
import {
  aggregateByCountry,
  filterSpecimens,
  getAllMines,
  getAvailableMineralTypes,
} from './lib/aggregator';
import { loadPublishedDataset } from './lib/assetPath';
import type { MineralDataset, ViewMode } from './types/mineral';

const INITIAL_DATASET: MineralDataset = {
  account: 'pk_mineral_collection',
  lastSyncedAt: '',
  totalFetchedPosts: 0,
  skippedPosts: 0,
  syncSource: 'cli',
  specimens: [],
};

export function PublicApp() {
  const [dataset, setDataset] = useState<MineralDataset>(INITIAL_DATASET);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('world');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('');
  const [selectedMineKey, setSelectedMineKey] = useState<string>('');
  const [mineralFilter, setMineralFilter] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 一般公開サイトは常に本番公開データ (./data/minerals.json) のみを表示する
  useEffect(() => {
    loadPublishedDataset('./')
      .then((published) => {
        setDataset(published);
      })
      .catch((err) => {
        setErrorMessage(
          err instanceof Error ? err.message : '公開データの読み込みに失敗しました。'
        );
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

  return (
    <div className="app-shell">
      <HeaderBar
        mode="public"
        lastSyncedAt={dataset.lastSyncedAt}
        totalSpecimens={dataset.specimens.length}
        countryCount={totalCountries}
        syncSource={dataset.syncSource}
      />

      <ControlBar
        isAdmin={false}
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
        {errorMessage && (
          <div className="status-banner is-error" role="status">
            <span>{errorMessage}</span>
            <button
              type="button"
              className="status-banner-close"
              onClick={() => setErrorMessage(null)}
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
          <MineGalleryDrawer
            mine={selectedMine}
            assetBasePrefix="./"
            onClose={handleCloseDrawer}
          />
        )}
      </div>
    </div>
  );
}

export default PublicApp;
