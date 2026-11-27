"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  monthCells,
  monthTitle,
  toDateKey,
  todayKey,
  weekdayLabels,
} from "@/lib/gifts/dates";

const iconProps = { size: 14, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

export function DayCalendar({
  year,
  monthIndex,
  selectedDates,
  maxSelected,
  onMonthChange,
  onToggleDate,
}: {
  year: number;
  monthIndex: number;
  selectedDates: readonly string[];
  maxSelected: number;
  onMonthChange: (year: number, monthIndex: number) => void;
  onToggleDate: (dateKey: string) => void;
}) {
  const selected = new Set(selectedDates);
  const [today, setToday] = useState<string | null>(null);
  const cells = monthCells(year, monthIndex);

  useEffect(() => {
    setToday(todayKey(new Date()));
  }, []);

  const shiftMonth = (delta: number) => {
    const month = monthIndex + delta;
    const nextYear = year + Math.floor(month / 12);
    const nextMonth = ((month % 12) + 12) % 12;
    onMonthChange(nextYear, nextMonth);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-full bg-white/5 text-zinc-200 hover:bg-white/10"
          aria-label="Mês anterior"
          onClick={() => shiftMonth(-1)}
        >
          <ChevronLeft {...iconProps} aria-hidden="true" />
        </button>
        <p className="font-mono text-[11px] text-zinc-100">{monthTitle(year, monthIndex)}</p>
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-full bg-white/5 text-zinc-200 hover:bg-white/10"
          aria-label="Próximo mês"
          onClick={() => shiftMonth(1)}
        >
          <ChevronRight {...iconProps} aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekdayLabels().map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="pb-1 text-center font-mono text-[9px] uppercase tracking-wide text-zinc-600"
          >
            {label}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day == null) {
            return <span key={`empty-${index}`} className="aspect-square" aria-hidden="true" />;
          }
          const key = toDateKey(year, monthIndex, day);
          const on = selected.has(key);
          const atLimit = !on && selected.size >= maxSelected;
          const isToday = key === today;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              aria-label={key}
              disabled={atLimit}
              onClick={() => onToggleDate(key)}
              className={`aspect-square rounded-lg font-mono text-[10px] transition disabled:cursor-not-allowed disabled:opacity-35 ${
                on
                  ? "bg-rose-400 text-zinc-950"
                  : isToday
                    ? "bg-white/10 text-zinc-100 ring-1 ring-rose-300/40 hover:bg-white/15"
                    : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
