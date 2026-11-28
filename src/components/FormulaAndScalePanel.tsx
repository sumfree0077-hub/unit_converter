import {
  CategoryDefinition,
  UnitDefinition,
  convertValue,
  formatConvertedNumber,
  getFormulaText,
} from '../data/units';

interface FormulaAndScalePanelProps {
  category: CategoryDefinition;
  fromUnit: UnitDefinition;
  toUnit: UnitDefinition;
  numericInput: number;
}

export function FormulaAndScalePanel({
  category,
  fromUnit,
  toUnit,
  numericInput,
}: FormulaAndScalePanelProps) {
  const formula = getFormulaText(category, fromUnit, toUnit);
  const converted = Number.isFinite(numericInput)
    ? convertValue(numericInput, fromUnit, toUnit)
    : NaN;

  // Temperature thermometer reference bar (-50°C to 150°C)
  const tempCelsius =
    category.id === 'temperature' && Number.isFinite(numericInput) && fromUnit.toBase
      ? fromUnit.toBase(numericInput)
      : null;

  const tempPercent =
    tempCelsius !== null
      ? Math.max(0, Math.min(100, ((tempCelsius + 50) / 200) * 100))
      : null;

  // Linear unit relative magnitude ratio bar (comparing 1 unit of from vs to)
  const ratio =
    category.id !== 'temperature' && fromUnit.factor && toUnit.factor
      ? fromUnit.factor / toUnit.factor
      : null;

  return (
    <section
      id="formula-reference"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              계산 공식 및 기준 비율
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              국제 표준(SI) 및 법정 계량 기준에 따른 정밀 환산식
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-[#0B0F17]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                정방향 환산 ({fromUnit.symbol} → {toUnit.symbol})
              </div>
              <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formula.primary}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-[#0B0F17]">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                역방향 환산 ({toUnit.symbol} → {fromUnit.symbol})
              </div>
              <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formula.inverse || '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Context Visual Scale */}
        <div className="w-full shrink-0 lg:w-72">
          {category.id === 'temperature' && tempPercent !== null && tempCelsius !== null ? (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B0F17]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">열역학 눈금 위치</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatConvertedNumber(tempCelsius, '2', true)} °C
                </span>
              </div>
              <div className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#0F52BA] transition-transform duration-200 dark:bg-[#3B82F6]"
                  style={{ width: `${tempPercent}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                <span>−50°C</span>
                <span>0°C 어는점</span>
                <span>100°C 끓는점</span>
              </div>
            </div>
          ) : ratio !== null ? (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B0F17]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">단위 크기 비교</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {ratio >= 1
                    ? `${fromUnit.symbol}이 더 큰 단위`
                    : `${toUnit.symbol}이 더 큰 단위`}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    {Number.isFinite(numericInput) ? formatConvertedNumber(numericInput, '2', true) : '—'} {fromUnit.symbol}
                  </span>
                  <span className="font-mono text-slate-400">=</span>
                  <span className="font-mono font-semibold text-[#0F52BA] dark:text-[#60A5FA]">
                    {Number.isFinite(converted) ? formatConvertedNumber(converted, '2', true) : '—'} {toUnit.symbol}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#0F52BA] dark:bg-[#3B82F6]"
                    style={{
                      width: `${Math.min(100, Math.max(8, ratio >= 1 ? 100 / Math.log10(ratio + 9) : 100 - 100 / Math.log10(1 / ratio + 9)))}%`,
                    }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {ratio >= 1
                    ? `1 ${fromUnit.symbol}은 1 ${toUnit.symbol}의 약 ${formatConvertedNumber(ratio, '2', true)}배`
                    : `1 ${toUnit.symbol}은 1 ${fromUnit.symbol}의 약 ${formatConvertedNumber(1 / ratio, '2', true)}배`}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
