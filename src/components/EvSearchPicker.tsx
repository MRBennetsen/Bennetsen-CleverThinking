import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EV_PRESETS, filterEvPresets } from '../data/presets';
import type { EvPreset } from '../engine/types';

interface EvSearchPickerProps {
  selectedId: string;
  whPerKm: number;
  onSelect: (presetId: string) => void;
}

export function EvSearchPicker({ selectedId, whPerKm, onSelect }: EvSearchPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedPreset = useMemo(
    () => EV_PRESETS.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  );

  const filtered = useMemo(() => filterEvPresets(query), [query]);
  const carCount = EV_PRESETS.length - 1; // ekskl. 'custom'

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  const handleChoose = (preset: EvPreset) => {
    onSelect(preset.id);
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex] ?? filtered[0];
      if (target) handleChoose(target);
    }
  };

  const displayLabel =
    selectedPreset && selectedPreset.id !== 'custom'
      ? `${selectedPreset.name} (${selectedPreset.whPerKm} Wh/km)`
      : `Brugerdefineret (${whPerKm} Wh/km)`;

  return (
    <div ref={containerRef} className="relative">
      <button
        id="ev-preset"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full rounded-xl border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] hover:border-[#0078d4]/60 px-3 py-2.5 text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0078d4]/50"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Search className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff] shrink-0" />
          <span className="truncate text-slate-900 dark:text-[#e5e5e5] font-medium">
            {displayLabel}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full cv-pill">
            {carCount} biler
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {open && (
        <div
          onKeyDown={handleKeyDown}
          className="absolute z-40 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#181818] shadow-2xl overflow-hidden"
        >
          <div className="p-2 border-b border-slate-200 dark:border-[#2a2a2a] flex items-center gap-2 bg-slate-50 dark:bg-[#141414]">
            <Search className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff] shrink-0 ml-1" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Søg blandt ${carCount} elbiler (fx "ID.4", "Tesla", "Kia")...`}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-[#e5e5e5] placeholder:text-slate-400 dark:placeholder:text-[#777777] focus:outline-none py-1"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Ryd søgning"
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-[#2a2a2a] text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div ref={listRef} role="listbox" className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-[#242424]">
            {filtered.length > 0 ? (
              filtered.map((ev, idx) => {
                const isSelected = ev.id === selectedId;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleChoose(ev)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0078d4]/15 dark:bg-[#0078d4]/20'
                        : isSelected
                          ? 'bg-slate-50 dark:bg-[#222222]'
                          : 'hover:bg-slate-50 dark:hover:bg-[#222222]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff] shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white truncate">
                          {ev.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f] truncate">
                        {ev.note}
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-xs font-semibold text-[#0078d4] dark:text-[#3898ff]">
                        {ev.whPerKm} Wh/km
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-[#7a7a7a]">
                        {(1000 / ev.whPerKm).toFixed(1)} km/kWh
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-3 space-y-2 text-center">
                <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
                  Ingen biler matchede "{query}"
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleChoose({
                      id: 'custom',
                      brand: 'Brugerdefineret',
                      name: 'Brugerdefineret forbrug',
                      whPerKm,
                      note: 'Indtast selv Wh/km',
                    })
                  }
                  className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium cv-pill hover:border-[#0078d4] cursor-pointer"
                >
                  Brug brugerdefineret forbrug ({whPerKm} Wh/km)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
