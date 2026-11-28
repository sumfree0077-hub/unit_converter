import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import {
  CategoryDefinition,
  PrecisionMode,
  convertValue,
  formatConvertedNumber,
} from '../data/units';

interface UnitComparisonTableProps {
  category: CategoryDefinition;
  numericInput: number;
  fromUnitId: string;
  toUnitId: string;
  precision: PrecisionMode;
  useGrouping: boolean;
  onSelectTargetUnit: (unitId: string) => void;
}

export function UnitComparisonTable({
  category,
  numericInput,
  fromUnitId,
  toUnitId,
  precision,
  useGrouping,
  onSelectTargetUnit,
}: UnitComparisonTableProps) {
  const [filterText, setFilterText] = useState('');
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null);

  const fromUnit = useMemo(
    () => category.units.find((u) => u.id === fromUnitId) ?? category.units[0],
    [category, fromUnitId]
  );

  const rows = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return category.units
      .filter((u) => {
        if (!q) return true;
        return (
          u.nameKo.toLowerCase().includes(q) ||
          u.nameEn.toLowerCase().includes(q) ||
          u.symbol.toLowerCase().includes(q)
        );
      })
      .map((unit) => {
        const val = Number.isFinite(numericInput)
          ? convertValue(numericInput, fromUnit, unit)
          : NaN;
        const formatted = formatConvertedNumber(val, precision, useGrouping);
        return {
          unit,
          val,
          formatted,
        };
      });
  }, [category.units, filterText, fromUnit, numericInput, precision, useGrouping]);

  const handleCopy = async (e: React.MouseEvent, unitId: string, text: string) => {
    e.stopPropagation();
    if (text === '—') return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUnitId(unitId);
      setTimeout(() => setCopiedUnitId((curr) => (curr === unitId ? null : curr)), 1400);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <section
      id="comparison-grid"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            전체 단위 동시 비교
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {category.nameKo} 분야의 모든 {category.units.length}개 단위를 실시간으로 비교합니다 · 행을 클릭하면 결과 단위로 지정됩니다
          </p>
        </div>
        <div className="relative w-full sm:w-56">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="현재 분류 내 단위 필터..."
            aria-label="현재 분류 내 단위 필터"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F52BA] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100 dark:focus:border-[#3B82F6]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-[#0B0F17]/60 dark:text-slate-400">
              <th className="py-2.5 pl-5 pr-3 font-medium">단위명</th>
              <th className="px-3 py-2.5 font-medium">기호</th>
              <th className="px-3 py-2.5 text-right font-medium">변환 결과</th>
              <th className="py-2.5 pl-3 pr-5 text-right font-medium">복사</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  검색 조건에 맞는 단위가 없습니다.
                </td>
              </tr>
            ) : (
              rows.map(({ unit, formatted }) => {
                const isSource = unit.id === fromUnitId;
                const isTarget = unit.id === toUnitId;
                const isCopied = copiedUnitId === unit.id;

                return (
                  <tr
                    key={unit.id}
                    onClick={() => onSelectTargetUnit(unit.id)}
                    className={`cursor-pointer transition-colors ${
                      isTarget
                        ? 'bg-[#0F52BA]/6 dark:bg-[#3B82F6]/10'
                        : isSource
                        ? 'bg-slate-50/80 dark:bg-slate-800/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {unit.nameKo}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {unit.nameEn}
                        </span>
                        {(isSource || isTarget || unit.note) && (
                          <span className="text-xs text-[#0F52BA] dark:text-[#60A5FA]">
                            {isSource
                              ? '· 기준'
                              : isTarget
                              ? '· 선택됨'
                              : unit.note
                              ? `· ${unit.note}`
                              : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
                      {unit.symbol}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatted}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, unit.id, formatted)}
                        aria-label={`${unit.nameKo} 값 복사`}
                        className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0F52BA] dark:text-slate-400 dark:hover:bg-slate-700/70 dark:hover:text-slate-100"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-600 dark:text-emerald-400 whitespace-nowrap">완료</span>
                          </>
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
