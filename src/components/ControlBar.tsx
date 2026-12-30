import { Filter, Globe, Mountain, Sparkles, X } from 'lucide-react';
import type { MineralTypeOption } from '../lib/aggregator';
import { LAST_IMPORT_FILTER_VALUE } from '../lib/importDiff';
import type { CountryGroup, MineGroup } from '../types/mineral';

interface ControlBarProps {
  isAdmin?: boolean;
  lastImportCount?: number;
  mineralOptions: MineralTypeOption[];
  mineralFilter: string;
  onMineralFilterChange: (value: string) => void;
  onClearMineralFilter: () => void;
  countryOptions: CountryGroup[];
  selectedCountryCode: string;
  onSelectCountry: (countryCode: string) => void;
  mineOptions: MineGroup[];
  selectedMineKey: string;
  onSelectMine: (mineKey: string) => void;
  filteredCount: number;
  totalCount: number;
}

export function ControlBar({
  isAdmin = false,
  lastImportCount = 0,
  mineralOptions,
  mineralFilter,
  onMineralFilterChange,
  onClearMineralFilter,
  countryOptions,
  selectedCountryCode,
  onSelectCountry,
  mineOptions,
  selectedMineKey,
  onSelectMine,
  filteredCount,
  totalCount,
}: ControlBarProps) {
  const isFiltered = Boolean(mineralFilter);
  const isLastImportSelected = mineralFilter === LAST_IMPORT_FILTER_VALUE;

  return (
    <nav className="control-bar" aria-label="地図の絞り込みと移動">
      <div className="control-group is-filter">
        <label className="control-label" htmlFor="mineral-filter-select">
          <Filter size={13} />
          <span>鉱物種</span>
        </label>
        <select
          id="mineral-filter-select"
          className={`control-select ${isFiltered ? 'is-active' : ''}`}
          value={mineralFilter}
          onChange={(e) => onMineralFilterChange(e.target.value)}
        >
          <option value="">すべての鉱物（{totalCount}件）</option>
          {isAdmin && (
            <option value={LAST_IMPORT_FILTER_VALUE}>
              今回取り込んだもの（{lastImportCount}件）
            </option>
          )}
          {mineralOptions.map((opt) => (
            <option key={opt.name} value={opt.name}>
              {opt.name}（{opt.count}）
            </option>
          ))}
        </select>

        {isAdmin && lastImportCount > 0 && (
          <button
            type="button"
            className={`last-import-chip ${isLastImportSelected ? 'is-active' : ''}`}
            onClick={() =>
              onMineralFilterChange(isLastImportSelected ? '' : LAST_IMPORT_FILTER_VALUE)
            }
            title="今回取り込んだ標本だけを表示します"
          >
            <Sparkles size={13} />
            <span>今回取込 ({lastImportCount})</span>
          </button>
        )}

        <button
          type="button"
          className={`clear-filter-btn ${isFiltered ? 'is-active' : ''}`}
          onClick={onClearMineralFilter}
          disabled={!isFiltered}
          title="絞り込みを解除します"
        >
          <X size={13} />
          <span>絞り込み解除</span>
        </button>
      </div>

      <div className="control-divider" aria-hidden="true" />

      <div className="control-group">
        <label className="control-label" htmlFor="country-select">
          <Globe size={13} />
          <span>国を指定</span>
        </label>
        <select
          id="country-select"
          className="control-select"
          value={selectedCountryCode}
          onChange={(e) => onSelectCountry(e.target.value)}
        >
          <option value="">国を選択して拡大...</option>
          {countryOptions.map((country) => (
            <option key={country.countryCode} value={country.countryCode}>
              {country.countryNameJa}（{country.count}件 / {country.mineCount}鉱山）
            </option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label className="control-label" htmlFor="mine-select">
          <Mountain size={13} />
          <span>鉱山を指定</span>
        </label>
        <select
          id="mine-select"
          className="control-select"
          value={selectedMineKey}
          onChange={(e) => onSelectMine(e.target.value)}
        >
          <option value="">鉱山を選択して拡大...</option>
          {mineOptions.map((mine) => (
            <option key={mine.mineKey} value={mine.mineKey}>
              {mine.mineNameJa} — {mine.countryNameJa}（{mine.count}）
            </option>
          ))}
        </select>
      </div>

      <div className="control-status-summary">
        表示中: <strong>{filteredCount}</strong> / {totalCount}点（{countryOptions.length}ヶ国）
      </div>
    </nav>
  );
}
