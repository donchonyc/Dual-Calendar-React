import { useEffect, useState } from 'react';
import {
  getMonthCalendarDays,
  parseIsoDate,
  type CalendarItem,
  type DDayEvent,
} from '../types/planner';
import { getTodayIso } from '../utils/time';

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

interface MiniMonthProps {
  selectedDate: string;
  itemsByDate: Record<string, CalendarItem[]>;
  ddays: DDayEvent[];
  onSelectDate: (iso: string) => void;
}

/**
 * Compact month calendar shown at the top of the dashboard sidebar.
 * Dots under each day flag scheduled items, timetable entries and D-Days.
 */
export function MiniMonth({
  selectedDate,
  itemsByDate,
  ddays,
  onSelectDate,
}: MiniMonthProps) {
  const selected = parseIsoDate(selectedDate);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());
  const todayIso = getTodayIso();

  useEffect(() => {
    const next = parseIsoDate(selectedDate);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }, [selectedDate]);

  const cells = getMonthCalendarDays(viewYear, viewMonth);

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div className="px-3 pb-2 pt-3">
      <header className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-bold text-light-on-surface tabular-nums dark:text-dark-on-surface">
          {viewYear}년 {viewMonth + 1}월
        </h2>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            aria-label="이전 달"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            aria-label="다음 달"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-7 text-center">
        {WEEKDAY_LABELS.map((label, index) => (
          <span
            key={label}
            className={`text-[10px] font-semibold ${
              index === 0
                ? 'text-light-error dark:text-dark-error'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-0.5 grid grid-cols-7">
        {cells.map((cell) => {
          const dayItems = itemsByDate[cell.iso] || [];
          const dotItems = dayItems.slice(0, 3);
          const hasDDay = ddays.some((d) => d.dateIso === cell.iso);
          const isSelected = cell.iso === selectedDate;
          const isToday = cell.iso === todayIso;

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(cell.iso)}
              aria-label={cell.iso}
              aria-pressed={isSelected}
              className="group flex cursor-pointer flex-col items-center gap-[3px] rounded-md py-[3px] transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                  isSelected
                    ? 'bg-light-primary font-bold text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : isToday
                      ? 'font-bold text-light-primary ring-1 ring-light-primary/50 dark:text-dark-primary dark:ring-dark-primary/60'
                      : cell.inCurrentMonth
                        ? 'text-light-on-surface dark:text-dark-on-surface'
                        : 'text-light-on-surface-variant/40 dark:text-dark-on-surface-variant/40'
                }`}
              >
                {cell.dayNum}
              </span>

              <span className="flex h-[5px] items-center justify-center gap-[2px]">
                {cell.inCurrentMonth &&
                  dotItems.map((item) => (
                    <span
                      key={item.id}
                      className={`h-[4px] w-[4px] rounded-full ${
                        item.kind === 'timetable'
                          ? 'bg-light-primary dark:bg-dark-primary'
                          : 'bg-on-schedule-container dark:bg-dark-secondary'
                      }`}
                    />
                  ))}
                {cell.inCurrentMonth && hasDDay && (
                  <span className="h-[4px] w-[4px] rounded-full bg-on-amber-container dark:bg-dark-tertiary" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="inline-flex items-center gap-1">
          <span className="h-[4px] w-[4px] rounded-full bg-on-schedule-container dark:bg-dark-secondary" />
          일정
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-[4px] w-[4px] rounded-full bg-light-primary dark:bg-dark-primary" />
          시간표
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-[4px] w-[4px] rounded-full bg-on-amber-container dark:bg-dark-tertiary" />
          디데이
        </span>
      </div>
    </div>
  );
}
