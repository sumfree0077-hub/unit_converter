import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { UNIT_CATEGORIES, UnitCategoryId, UnitDefinition } from '../data/units';

interface SearchResultItem {
  categoryId: UnitCategoryId;
  categoryNameKo: string;
  unit: UnitDefinition;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUnit: (categoryId: UnitCategoryId, unitId: string) => void;
}

export function SearchModal({ isOpen, onClose, onSelectUnit }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];
    for (const cat of UNIT_CATEGORIES) {
      for (const unit of cat.units) {
        items.push({
          categoryId: cat.id,
          categoryNameKo: cat.nameKo,
          unit,
        });
      }
    }
    return items;
  }, []);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return allItems.slice(0, 14);
    return allItems.filter((item) => {
      const { unit, categoryNameKo } = item;
      return (
        unit.nameKo.toLowerCase().includes(trimmed) ||
        unit.nameEn.toLowerCase().includes(trimmed) ||
        unit.symbol.toLowerCase().includes(trimmed) ||
        categoryNameKo.toLowerCase().includes(trimmed)
      );
    });
  }, [allItems, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      const selected = filtered[activeIndex];
      onSelectUnit(selected.categoryId, selected.unit.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 pt-[12vh] px-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="단위 빠른 검색"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="단위명, 기호 또는 분류 검색 (예: 평, psi, 화씨, GiB)..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="검색 닫기"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0F52BA] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                일치하는 단위를 찾을 수 없습니다
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                한글 단위명, 영문명 또는 단위 기호(예: m², kg, °C)로 다시 검색해 보세요.
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${item.categoryId}-${item.unit.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectUnit(item.categoryId, item.unit.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                    isActive
                      ? 'bg-[#0F52BA]/8 dark:bg-[#3B82F6]/12'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="w-16 shrink-0 font-mono text-sm font-semibold text-[#0F52BA] dark:text-[#60A5FA]">
                      {item.unit.symbol}
                    </span>
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.unit.nameKo}
                      </span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                        {item.unit.nameEn}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="whitespace-nowrap">{item.categoryNameKo}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0B0F17] dark:text-slate-400">
          <span>방향키로 이동 · Enter로 선택</span>
          <span>ESC 닫기</span>
        </div>
      </div>
    </div>
  );
}
