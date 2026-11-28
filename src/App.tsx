import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Moon,
  RotateCcw,
  Search,
  Star,
  Sun,
} from 'lucide-react';
import {
  PrecisionMode,
  UNIT_CATEGORIES,
  UnitCategoryId,
  convertValue,
  formatConvertedNumber,
  formatRawInputFromConversion,
  getCategoryById,
  getUnitById,
} from './data/units';
import { SearchModal } from './components/SearchModal';
import { UnitComparisonTable } from './components/UnitComparisonTable';
import { FormulaAndScalePanel } from './components/FormulaAndScalePanel';
import { HistoryAndFavorites, SavedConversionItem } from './components/HistoryAndFavorites';

const STORAGE_KEYS = {
  favorites: 'metro_converter_favorites_v1',
  history: 'metro_converter_history_v1',
  theme: 'metro_converter_theme_v1',
  precision: 'metro_converter_precision_v1',
  grouping: 'metro_converter_grouping_v1',
};

const PRECISION_OPTIONS: { value: PrecisionMode; label: string }[] = [
  { value: 'auto', label: '자동' },
  { value: '2', label: '2자리' },
  { value: '4', label: '4자리' },
  { value: '6', label: '6자리' },
  { value: '8', label: '8자리' },
];

function sanitizeNumericInput(raw: string): string {
  // Allow digits, single leading minus, decimal point, and scientific e/E
  const cleaned = raw.replace(/,/g, '').replace(/[^0-9eE.+-]/g, '');
  return cleaned;
}

export default function App() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>('area');
  const activeCategory = useMemo(() => getCategoryById(categoryId), [categoryId]);

  const [fromUnitId, setFromUnitId] = useState<string>(activeCategory.defaultFromId);
  const [toUnitId, setToUnitId] = useState<string>(activeCategory.defaultToId);

  // Bidirectional text state: tracks whichever field the user is actively editing
  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromText, setFromText] = useState<string>(activeCategory.defaultValue);
  const [toText, setToText] = useState<string>(() => {
    const cat = getCategoryById('area');
    const f = getUnitById(cat, cat.defaultFromId);
    const t = getUnitById(cat, cat.defaultToId);
    const res = convertValue(Number(cat.defaultValue), f, t);
    return formatConvertedNumber(res, 'auto', true);
  });

  const [precision, setPrecision] = useState<PrecisionMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.precision) as PrecisionMode | null;
      if (saved && ['auto', '2', '4', '6', '8'].includes(saved)) return saved;
    } catch {
      // ignore
    }
    return 'auto';
  });

  const [useGrouping, setUseGrouping] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.grouping);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore
    }
    return false;
  });

  const [favorites, setFavorites] = useState<SavedConversionItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.favorites);
      return raw ? (JSON.parse(raw) as SavedConversionItem[]) : [];
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState<SavedConversionItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.history);
      return raw ? (JSON.parse(raw) as SavedConversionItem[]) : [];
    } catch {
      return [];
    }
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [copiedSide, setCopiedSide] = useState<'from' | 'to' | null>(null);

  const fromUnit = useMemo(() => getUnitById(activeCategory, fromUnitId), [activeCategory, fromUnitId]);
  const toUnit = useMemo(() => getUnitById(activeCategory, toUnitId), [activeCategory, toUnitId]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Persist preferences & saved lists
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.precision, precision);
      localStorage.setItem(STORAGE_KEYS.grouping, String(useGrouping));
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [precision, useGrouping, favorites, history]);

  // Global keyboard shortcut (Cmd/Ctrl + K) for search modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Recompute the opposite field whenever units or formatting options change
  useEffect(() => {
    if (activeSide === 'from') {
      const parsed = fromText.trim() === '' ? NaN : Number(fromText.replace(/,/g, ''));
      if (!Number.isFinite(parsed)) {
        setToText('');
      } else {
        const result = convertValue(parsed, fromUnit, toUnit);
        setToText(formatConvertedNumber(result, precision, useGrouping));
      }
    } else {
      const parsed = toText.trim() === '' ? NaN : Number(toText.replace(/,/g, ''));
      if (!Number.isFinite(parsed)) {
        setFromText('');
      } else {
        const result = convertValue(parsed, toUnit, fromUnit);
        setFromText(formatConvertedNumber(result, precision, useGrouping));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromUnit, toUnit, precision, useGrouping]);

  const numericFromValue = useMemo(() => {
    const clean = fromText.replace(/,/g, '').trim();
    if (clean === '' || clean === '-' || clean === '.') return NaN;
    return Number(clean);
  }, [fromText]);

  const numericToValue = useMemo(() => {
    const clean = toText.replace(/,/g, '').trim();
    if (clean === '' || clean === '-' || clean === '.') return NaN;
    return Number(clean);
  }, [toText]);

  const recordHistory = useCallback(
    (catId: UnitCategoryId, fId: string, tId: string, valStr: string, resultNum: number) => {
      if (!valStr || !Number.isFinite(resultNum) || fId === tId) return;
      setHistory((prev) => {
        const latest = prev[0];
        if (
          latest &&
          latest.categoryId === catId &&
          latest.fromUnitId === fId &&
          latest.toUnitId === tId &&
          latest.value === valStr
        ) {
          return prev;
        }
        const entry: SavedConversionItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          categoryId: catId,
          fromUnitId: fId,
          toUnitId: tId,
          value: valStr,
          result: resultNum,
          timestamp: Date.now(),
        };
        return [entry, ...prev].slice(0, 12);
      });
    },
    []
  );

  // Debounced history recording on input changes
  const historyTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (historyTimerRef.current) {
      window.clearTimeout(historyTimerRef.current);
    }
    if (!Number.isFinite(numericFromValue) || !Number.isFinite(numericToValue)) return;
    historyTimerRef.current = window.setTimeout(() => {
      recordHistory(categoryId, fromUnit.id, toUnit.id, fromText.replace(/,/g, ''), numericToValue);
    }, 1000);
    return () => {
      if (historyTimerRef.current) window.clearTimeout(historyTimerRef.current);
    };
  }, [categoryId, fromUnit.id, toUnit.id, fromText, numericFromValue, numericToValue, recordHistory]);

  const handleSelectCategory = (nextCatId: UnitCategoryId) => {
    const nextCat = getCategoryById(nextCatId);
    const f = getUnitById(nextCat, nextCat.defaultFromId);
    const t = getUnitById(nextCat, nextCat.defaultToId);
    setCategoryId(nextCatId);
    setFromUnitId(f.id);
    setToUnitId(t.id);
    setActiveSide('from');
    setFromText(nextCat.defaultValue);
    const res = convertValue(Number(nextCat.defaultValue), f, t);
    setToText(formatConvertedNumber(res, precision, useGrouping));
  };

  const handleFromChange = (raw: string) => {
    const clean = sanitizeNumericInput(raw);
    setActiveSide('from');
    setFromText(clean);
    if (clean === '' || clean === '-' || clean === '.' || clean === '-.') {
      setToText('');
      return;
    }
    const num = Number(clean);
    if (Number.isFinite(num)) {
      const converted = convertValue(num, fromUnit, toUnit);
      setToText(formatConvertedNumber(converted, precision, useGrouping));
    } else {
      setToText('');
    }
  };

  const handleToChange = (raw: string) => {
    const clean = sanitizeNumericInput(raw);
    setActiveSide('to');
    setToText(clean);
    if (clean === '' || clean === '-' || clean === '.' || clean === '-.') {
      setFromText('');
      return;
    }
    const num = Number(clean);
    if (Number.isFinite(num)) {
      const converted = convertValue(num, toUnit, fromUnit);
      setFromText(formatConvertedNumber(converted, precision, useGrouping));
    } else {
      setFromText('');
    }
  };

  const handleSwapUnits = () => {
    const prevFrom = fromUnitId;
    const prevTo = toUnitId;
    setFromUnitId(prevTo);
    setToUnitId(prevFrom);
    setActiveSide('from');
    if (Number.isFinite(numericFromValue)) {
      const nextFromUnit = getUnitById(activeCategory, prevTo);
      const nextToUnit = getUnitById(activeCategory, prevFrom);
      const converted = convertValue(numericFromValue, nextFromUnit, nextToUnit);
      setToText(formatConvertedNumber(converted, precision, useGrouping));
    }
  };

  const handlePresetClick = (value: number, fId: string, tId: string) => {
    const f = getUnitById(activeCategory, fId);
    const t = getUnitById(activeCategory, tId);
    setFromUnitId(f.id);
    setToUnitId(t.id);
    setActiveSide('from');
    const valStr = String(value);
    setFromText(valStr);
    const converted = convertValue(value, f, t);
    setToText(formatConvertedNumber(converted, precision, useGrouping));
    recordHistory(categoryId, f.id, t.id, valStr, converted);
  };

  const handleQuickNumberClick = (val: number) => {
    setActiveSide('from');
    setFromText(String(val));
    const converted = convertValue(val, fromUnit, toUnit);
    setToText(formatConvertedNumber(converted, precision, useGrouping));
  };

  const handleToggleSign = () => {
    if (!Number.isFinite(numericFromValue)) return;
    const negated = -numericFromValue;
    setActiveSide('from');
    setFromText(formatRawInputFromConversion(negated));
    const converted = convertValue(negated, fromUnit, toUnit);
    setToText(formatConvertedNumber(converted, precision, useGrouping));
  };

  const handleResetCategory = () => {
    setActiveSide('from');
    setFromUnitId(activeCategory.defaultFromId);
    setToUnitId(activeCategory.defaultToId);
    setFromText(activeCategory.defaultValue);
    const f = getUnitById(activeCategory, activeCategory.defaultFromId);
    const t = getUnitById(activeCategory, activeCategory.defaultToId);
    const res = convertValue(Number(activeCategory.defaultValue), f, t);
    setToText(formatConvertedNumber(res, precision, useGrouping));
  };

  const handleCopy = async (side: 'from' | 'to') => {
    const text = side === 'from' ? fromText : toText;
    if (!text || text === '—') return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSide(side);
      setTimeout(() => setCopiedSide((curr) => (curr === side ? null : curr)), 1400);
    } catch {
      // ignore if clipboard unavailable
    }
  };

  const isFavoriteActive = useMemo(
    () =>
      favorites.some(
        (fav) =>
          fav.categoryId === categoryId &&
          fav.fromUnitId === fromUnit.id &&
          fav.toUnitId === toUnit.id
      ),
    [favorites, categoryId, fromUnit.id, toUnit.id]
  );

  const handleToggleFavorite = () => {
    if (isFavoriteActive) {
      setFavorites((prev) =>
        prev.filter(
          (fav) =>
            !(
              fav.categoryId === categoryId &&
              fav.fromUnitId === fromUnit.id &&
              fav.toUnitId === toUnit.id
            )
        )
      );
      return;
    }
    const newFav: SavedConversionItem = {
      id: `${categoryId}-${fromUnit.id}-${toUnit.id}`,
      categoryId,
      fromUnitId: fromUnit.id,
      toUnitId: toUnit.id,
      value: fromText || '1',
      result: Number.isFinite(numericToValue) ? numericToValue : convertValue(1, fromUnit, toUnit),
      timestamp: Date.now(),
    };
    setFavorites((prev) => [newFav, ...prev].slice(0, 12));
  };

  const handleApplySaved = (item: SavedConversionItem) => {
    const cat = getCategoryById(item.categoryId);
    const f = getUnitById(cat, item.fromUnitId);
    const t = getUnitById(cat, item.toUnitId);
    setCategoryId(cat.id);
    setFromUnitId(f.id);
    setToUnitId(t.id);
    setActiveSide('from');
    setFromText(item.value);
    const res = convertValue(Number(item.value), f, t);
    setToText(formatConvertedNumber(res, precision, useGrouping));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSelect = (nextCatId: UnitCategoryId, unitId: string) => {
    const cat = getCategoryById(nextCatId);
    setCategoryId(cat.id);
    setFromUnitId(unitId);
    const fallbackTarget =
      cat.units.find((u) => u.id !== unitId)?.id ?? cat.defaultToId;
    setToUnitId(fallbackTarget);
    setActiveSide('from');
    setFromText(cat.defaultValue);
    const f = getUnitById(cat, unitId);
    const t = getUnitById(cat, fallbackTarget);
    const res = convertValue(Number(cat.defaultValue), f, t);
    setToText(formatConvertedNumber(res, precision, useGrouping));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] transition-colors dark:bg-[#0B0F17] dark:text-[#F1F5F9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#111827]/95">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#converter"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            메트로 단위변환
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#converter"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              변환기
            </a>
            <a
              href="#formula-reference"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              계산 공식
            </a>
            <a
              href="#comparison-grid"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              전체 비교
            </a>
            <a
              href="#history-favorites"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
            >
              저장 및 기록
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F52BA] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D449C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] whitespace-nowrap shrink-0 dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>단위 검색</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="converter" className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          {/* Desktop Category Sidebar */}
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#111827]">
              <div className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                측정 분야 ({UNIT_CATEGORIES.length})
              </div>
              <ul className="space-y-0.5">
                {UNIT_CATEGORIES.map((cat) => {
                  const isActive = cat.id === categoryId;
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#0F52BA]/10 font-semibold text-[#0F52BA] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]'
                            : 'font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                        }`}
                      >
                        <span className="truncate">{cat.nameKo}</span>
                        <span className="ml-2 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                          {cat.units.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Main Workbench Column */}
          <div className="min-w-0 flex-1 space-y-6">
            {/* Mobile / Tablet Category Selector Strip */}
            <div className="lg:hidden">
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
                role="tablist"
                aria-label="단위 분야 선택"
              >
                {UNIT_CATEGORIES.map((cat) => {
                  const isActive = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#0F52BA] text-white dark:bg-[#2563EB]'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300'
                      }`}
                    >
                      {cat.nameKo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Header + Workspace Calibration Toolbar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1
                  className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100"
                  style={{ textWrap: 'balance' }}
                >
                  {activeCategory.nameKo} 단위 변환
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {activeCategory.nameEn} · {activeCategory.description}
                </p>
              </div>

              {/* Workspace Toolbar: Precision, Grouping, Theme */}
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#111827]"
                  role="group"
                  aria-label="소수점 정밀도"
                >
                  {PRECISION_OPTIONS.map((opt) => {
                    const active = precision === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPrecision(opt.value)}
                        className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setUseGrouping((g) => !g)}
                  aria-pressed={useGrouping}
                  className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    useGrouping
                      ? 'border-[#0F52BA]/40 bg-[#0F52BA]/8 text-[#0F52BA] dark:border-[#3B82F6]/40 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-400'
                  }`}
                >
                  쉼표 구분
                </button>

                <button
                  type="button"
                  onClick={() => setIsDark((d) => !d)}
                  aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {isDark ? (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>라이트</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>다크</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Primary Bidirectional Conversion Surface */}
            <section
              aria-label="실시간 양방향 단위 변환기"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
            >
              <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-5">
                {/* FROM Column */}
                <div className="min-w-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="from-unit-select"
                      className="text-xs font-semibold text-slate-600 dark:text-slate-400"
                    >
                      기준 단위
                    </label>
                    <button
                      type="button"
                      onClick={() => handleCopy('from')}
                      className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      {copiedSide === 'from' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>복사</span>
                        </>
                      )}
                    </button>
                  </div>

                  <select
                    id="from-unit-select"
                    value={fromUnit.id}
                    onChange={(e) => setFromUnitId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-[#0F52BA] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100 dark:focus:border-[#3B82F6]"
                  >
                    {activeCategory.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nameKo} ({u.symbol}) — {u.nameEn}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex items-center">
                    <input
                      id="from-value-input"
                      type="text"
                      inputMode="decimal"
                      value={fromText}
                      onChange={(e) => handleFromChange(e.target.value)}
                      placeholder="0"
                      aria-label="기준 값 입력"
                      className="h-16 w-full rounded-lg border border-slate-200 bg-white pl-4 pr-16 font-mono text-2xl font-semibold tabular-nums text-slate-900 placeholder:text-slate-300 focus:border-[#0F52BA] focus:outline-none sm:text-3xl dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100 dark:placeholder:text-slate-600 dark:focus:border-[#3B82F6]"
                    />
                    <span className="pointer-events-none absolute right-4 font-mono text-sm font-medium text-slate-400 dark:text-slate-500">
                      {fromUnit.symbol}
                    </span>
                  </div>
                </div>

                {/* Swap Control */}
                <div className="flex items-center justify-center md:pt-7">
                  <button
                    type="button"
                    onClick={handleSwapUnits}
                    aria-label="기준 단위와 변환 단위 서로 바꾸기"
                    title="단위 맞바꾸기"
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-150 hover:border-[#0F52BA] hover:bg-[#0F52BA] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0F52BA] dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-300 dark:hover:border-[#3B82F6] dark:hover:bg-[#2563EB] dark:hover:text-white"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>

                {/* TO Column */}
                <div className="min-w-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="to-unit-select"
                      className="text-xs font-semibold text-slate-600 dark:text-slate-400"
                    >
                      변환 결과 (역입력 가능)
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleToggleFavorite}
                        aria-pressed={isFavoriteActive}
                        aria-label={isFavoriteActive ? '즐겨찾기에서 제거' : '즐겨찾기에 저장'}
                        className={`inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isFavoriteActive
                            ? 'text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isFavoriteActive ? 'fill-current' : ''}`} />
                        <span>{isFavoriteActive ? '저장됨' : '즐겨찾기'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy('to')}
                        className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        {copiedSide === 'to' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-600 dark:text-emerald-400">복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>복사</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <select
                    id="to-unit-select"
                    value={toUnit.id}
                    onChange={(e) => setToUnitId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-[#0F52BA] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100 dark:focus:border-[#3B82F6]"
                  >
                    {activeCategory.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nameKo} ({u.symbol}) — {u.nameEn}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex items-center">
                    <input
                      id="to-value-input"
                      type="text"
                      inputMode="decimal"
                      value={toText}
                      onChange={(e) => handleToChange(e.target.value)}
                      placeholder="0"
                      aria-label="변환 결과 값 입력"
                      className="h-16 w-full rounded-lg border border-[#0F52BA]/35 bg-[#0F52BA]/[0.03] pl-4 pr-16 font-mono text-2xl font-semibold tabular-nums text-[#0F52BA] placeholder:text-slate-300 focus:border-[#0F52BA] focus:bg-white focus:outline-none sm:text-3xl dark:border-[#3B82F6]/40 dark:bg-[#3B82F6]/[0.06] dark:text-[#60A5FA] dark:placeholder:text-slate-600 dark:focus:border-[#3B82F6] dark:focus:bg-[#0B0F17]"
                    />
                    <span className="pointer-events-none absolute right-4 font-mono text-sm font-medium text-[#0F52BA]/70 dark:text-[#60A5FA]/80">
                      {toUnit.symbol}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Values & Category Presets Strip */}
              <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    빠른 입력
                  </span>
                  {[1, 10, 100, 1000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleQuickNumberClick(v)}
                      className="min-h-[32px] rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      {v.toLocaleString('en-US')}
                    </button>
                  ))}
                  {categoryId === 'temperature' && (
                    <button
                      type="button"
                      onClick={handleToggleSign}
                      className="min-h-[32px] rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      +/− 부호 반전
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetCategory}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    자주 쓰는 변환
                  </span>
                  {activeCategory.presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        handlePresetClick(preset.value, preset.fromUnitId, preset.toUnitId)
                      }
                      className="min-h-[32px] rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 transition-colors hover:bg-[#0F52BA]/10 hover:text-[#0F52BA] whitespace-nowrap shrink-0 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#3B82F6]/20 dark:hover:text-[#60A5FA]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Formula & Scale Reference */}
            <FormulaAndScalePanel
              category={activeCategory}
              fromUnit={fromUnit}
              toUnit={toUnit}
              numericInput={numericFromValue}
            />

            {/* All-Units Comparison Grid */}
            <UnitComparisonTable
              category={activeCategory}
              numericInput={numericFromValue}
              fromUnitId={fromUnit.id}
              toUnitId={toUnit.id}
              precision={precision}
              useGrouping={useGrouping}
              onSelectTargetUnit={(unitId) => setToUnitId(unitId)}
            />

            {/* Favorites & Recent History */}
            <HistoryAndFavorites
              favorites={favorites}
              history={history}
              precision={precision}
              useGrouping={useGrouping}
              onApply={handleApplySaved}
              onRemoveFavorite={(id) =>
                setFavorites((prev) => prev.filter((item) => item.id !== id))
              }
              onClearHistory={() => setHistory([])}
            />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:text-slate-400">
          <span>메트로 단위변환 · 국제 표준(SI) 및 한국 법정 계량 단위 기준</span>
          <span>Ctrl+K 또는 상단 단위 검색 버튼으로 90여 개 단위를 즉시 찾을 수 있습니다</span>
        </div>
      </footer>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectUnit={handleSearchSelect}
      />
    </div>
  );
}
