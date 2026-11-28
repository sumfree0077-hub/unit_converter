import { Star, Trash2, ArrowRight, RotateCcw } from 'lucide-react';
import { UnitCategoryId, getCategoryById, getUnitById, PrecisionMode, formatConvertedNumber } from '../data/units';

export interface SavedConversionItem {
  id: string;
  categoryId: UnitCategoryId;
  fromUnitId: string;
  toUnitId: string;
  value: string;
  result: number;
  timestamp: number;
}

interface HistoryAndFavoritesProps {
  favorites: SavedConversionItem[];
  history: SavedConversionItem[];
  precision: PrecisionMode;
  useGrouping: boolean;
  onApply: (item: SavedConversionItem) => void;
  onRemoveFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export function HistoryAndFavorites({
  favorites,
  history,
  precision,
  useGrouping,
  onApply,
  onRemoveFavorite,
  onClearHistory,
}: HistoryAndFavoritesProps) {
  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <section id="history-favorites" className="grid gap-5 lg:grid-cols-2">
      {/* Favorites */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              즐겨찾기 단위 조합
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              자주 쓰는 변환 조합을 저장하고 한 번에 불러옵니다
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {favorites.length}건
          </span>
        </div>

        {favorites.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              아직 즐겨찾기에 저장된 조합이 없습니다
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              상단 변환기의 별 아이콘을 눌러 자주 사용하는 단위를 고정해 보세요.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {favorites.map((item) => {
              const cat = getCategoryById(item.categoryId);
              const from = getUnitById(cat, item.fromUnitId);
              const to = getUnitById(cat, item.toUnitId);
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <button
                    type="button"
                    onClick={() => onApply(item)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#0F52BA]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                        <span className="truncate">{from.nameKo}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{to.nameKo}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {cat.nameKo} · {from.symbol} → {to.symbol}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-[#0F52BA] dark:text-[#60A5FA]">
                      불러오기
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(item.id)}
                    aria-label="즐겨찾기 삭제"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-amber-500 transition-colors hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
                  >
                    <Star className="h-4 w-4 fill-current" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Recent History */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              최근 변환 기록
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              자동으로 기록된 최근 계산 내역입니다
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>기록 비우기</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              최근 변환 기록이 비어 있습니다
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              숫자를 입력하거나 프리셋을 선택하면 기록이 여기에 누적됩니다.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {history.map((item) => {
              const cat = getCategoryById(item.categoryId);
              const from = getUnitById(cat, item.fromUnitId);
              const to = getUnitById(cat, item.toUnitId);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onApply(item)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100">
                        <span>
                          {item.value} {from.symbol}
                        </span>
                        <span className="text-slate-400">=</span>
                        <span className="font-semibold text-[#0F52BA] dark:text-[#60A5FA]">
                          {formatConvertedNumber(item.result, precision, useGrouping)} {to.symbol}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {cat.nameKo} · {formatTime(item.timestamp)}
                      </div>
                    </div>
                    <RotateCcw className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
