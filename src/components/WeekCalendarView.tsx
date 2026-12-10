import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getWeekDaysAround,
  parseIsoDate,
  type CalendarItem,
  type DDayEvent,
} from '../types/planner';
import {
  DAY_MINUTES,
  HOUR_HEIGHT,
  formatHourLabel,
  formatWeekRangeLabel,
  getTodayIso,
  minutesToTime,
  parseTimeToMinutes,
  shiftIsoDate,
} from '../utils/time';

const HOURS = Array.from({ length: 24 }, (_, index) => index);
const SLOT_MINUTES = 30;
const SLOT_COUNT = DAY_MINUTES / SLOT_MINUTES;
const DEFAULT_EVENT_MINUTES = 60;

interface WeekCalendarViewProps {
  selectedDate: string;
  itemsByDate: Record<string, CalendarItem[]>;
  ddays: DDayEvent[];
  onSelectDate: (iso: string) => void;
  onOpenAddForDate: (dateIso: string, time?: string) => void;
  onToggleItemDone: (dateIso: string, itemId: string) => void;
  onRemoveItem: (dateIso: string, itemId: string) => void;
}

interface PositionedEvent {
  item: CalendarItem;
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

/**
 * Lays out one day's events, giving overlapping events their own columns.
 */
function layoutDay(items: CalendarItem[]): PositionedEvent[] {
  const events = items
    .map((item) => {
      const start = parseTimeToMinutes(item.time);
      return {
        item,
        start,
        end: Math.min(start + DEFAULT_EVENT_MINUTES, DAY_MINUTES),
      };
    })
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const clusters: (typeof events)[] = [];
  let current: typeof events = [];
  let clusterEnd = -1;

  events.forEach((event) => {
    if (current.length > 0 && event.start >= clusterEnd) {
      clusters.push(current);
      current = [];
      clusterEnd = -1;
    }
    current.push(event);
    clusterEnd = Math.max(clusterEnd, event.end);
  });
  if (current.length > 0) clusters.push(current);

  const positioned: PositionedEvent[] = [];
  clusters.forEach((cluster) => {
    const laneEnds: number[] = [];
    const assigned: { event: (typeof events)[number]; lane: number }[] = [];

    cluster.forEach((event) => {
      let lane = laneEnds.findIndex((end) => end <= event.start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(event.end);
      } else {
        laneEnds[lane] = event.end;
      }
      assigned.push({ event, lane });
    });

    const lanes = laneEnds.length;
    assigned.forEach(({ event, lane }) => {
      positioned.push({ ...event, lane, lanes });
    });
  });

  return positioned;
}

export function WeekCalendarView({
  selectedDate,
  itemsByDate,
  ddays,
  onSelectDate,
  onOpenAddForDate,
  onToggleItemDone,
  onRemoveItem,
}: WeekCalendarViewProps) {
  const weekDays = useMemo(
    () => getWeekDaysAround(selectedDate),
    [selectedDate]
  );
  const todayIso = getTodayIso();
  const weekKey = weekDays[0].iso;
  const todayInWeek = weekDays.some((day) => day.iso === todayIso);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [nowMinutes, setNowMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Scroll to the current time (or 7am) whenever the week changes.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const anchor = todayInWeek ? nowMinutes : 7 * 60;
    element.scrollTop = Math.max(0, (anchor / 60) * HOUR_HEIGHT - 160);
    // nowMinutes is intentionally excluded: only re-anchor when the week changes.
  }, [weekKey, todayInWeek]);

  const weekStart = parseIsoDate(weekDays[0].iso);
  const weekEnd = parseIsoDate(weekDays[6].iso);
  const monthLabel =
    weekStart.getMonth() === weekEnd.getMonth()
      ? `${weekStart.getFullYear()}년 ${weekStart.getMonth() + 1}월`
      : `${weekStart.getFullYear()}년 ${weekStart.getMonth() + 1}월 – ${
          weekEnd.getMonth() + 1
        }월`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Week toolbar */}
      <div className="flex h-12 shrink-0 items-center gap-1.5 border-b border-light-outline-variant bg-light-surface px-2.5 dark:border-dark-outline-variant dark:bg-dark-surface lg:px-4">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onSelectDate(shiftIsoDate(selectedDate, -7))}
            aria-label="이전 주"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(shiftIsoDate(selectedDate, 7))}
            aria-label="다음 주"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(todayIso)}
            className="ml-1 inline-flex h-8 cursor-pointer items-center rounded-md border border-light-outline-variant px-2.5 text-[12px] font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            오늘
          </button>
        </div>

        <div className="ml-1.5 flex min-w-0 items-baseline gap-2">
          <h1 className="truncate text-[15px] font-bold tracking-[-0.2px] text-light-on-surface tabular-nums dark:text-dark-on-surface">
            {monthLabel}
          </h1>
          <span className="hidden shrink-0 text-[11px] font-medium text-light-on-surface-variant tabular-nums dark:text-dark-on-surface-variant sm:inline">
            {formatWeekRangeLabel(weekDays[0].iso, weekDays[6].iso)}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenAddForDate(selectedDate)}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-light-primary px-2.5 text-[12px] font-bold text-light-on-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-light-primary dark:bg-dark-primary dark:text-dark-on-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span className="hidden sm:inline">일정 추가</span>
          </button>
        </div>
      </div>

      {/* Scrollable week grid */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        {/* Day header (sticky while the hours scroll) */}
        <div className="sticky top-0 z-30 flex min-w-[720px] border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-sm dark:border-dark-outline-variant dark:bg-dark-surface/95">
          <div className="flex w-14 shrink-0 items-end justify-center border-r border-light-outline-variant pb-1.5 dark:border-dark-outline-variant">
            <span className="text-[9px] font-semibold text-light-on-surface-variant/80 tabular-nums dark:text-dark-on-surface-variant/80">
              GMT+9
            </span>
          </div>

          {weekDays.map((day) => {
            const isToday = day.iso === todayIso;
            const isSelected = day.iso === selectedDate;
            const dayDDays = ddays.filter((dday) => dday.dateIso === day.iso);
            const date = parseIsoDate(day.iso);

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => onSelectDate(day.iso)}
                aria-label={day.fullLabel}
                aria-current={isToday ? 'date' : undefined}
                className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.5 border-l border-light-outline-variant px-1 pb-1.5 pt-2 transition-colors first:border-l-0 hover:bg-light-surface-container/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:border-dark-outline-variant dark:hover:bg-dark-surface-container/70 dark:focus-visible:ring-dark-primary ${
                  isSelected ? 'bg-light-primary/[0.04] dark:bg-dark-primary/[0.08]' : ''
                }`}
              >
                <span
                  className={`text-[10px] font-semibold ${
                    isToday
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {day.weekdayShort}
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[15px] font-bold tabular-nums transition-colors ${
                    isToday
                      ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {date.getDate()}
                </span>
                <span className="flex h-[14px] w-full items-center justify-center gap-1 overflow-hidden">
                  {dayDDays.slice(0, 2).map((dday) => (
                    <span
                      key={dday.id}
                      title={dday.title}
                      className="max-w-[80%] truncate rounded-sm bg-amber-container px-1 text-[9px] font-semibold leading-[13px] text-on-amber-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container"
                    >
                      {dday.title}
                    </span>
                  ))}
                  {dayDDays.length > 2 && (
                    <span className="text-[9px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      +{dayDDays.length - 2}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="flex min-w-[720px]"
          style={{ height: DAY_MINUTES / 60 * HOUR_HEIGHT }}
        >
          {/* Hour gutter */}
          <div className="relative w-14 shrink-0 border-r border-light-outline-variant dark:border-dark-outline-variant">
            {HOURS.map((hour) => (
              <span
                key={hour}
                className="absolute right-1.5 -translate-y-1/2 text-[10px] font-medium leading-none text-light-on-surface-variant tabular-nums dark:text-dark-on-surface-variant"
                style={{ top: hour * HOUR_HEIGHT }}
              >
                {hour === 0 ? '' : formatHourLabel(hour)}
              </span>
            ))}
          </div>

          {/* Day columns */}
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute inset-x-0 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/80"
                  style={{ top: hour * HOUR_HEIGHT }}
                />
              ))}
            </div>

            <div className="absolute inset-0 grid grid-cols-7">
              {weekDays.map((day) => {
                const positioned = layoutDay(itemsByDate[day.iso] || []);
                const isToday = day.iso === todayIso;

                return (
                  <div
                    key={day.iso}
                    className={`relative border-l border-light-outline-variant/70 first:border-l-0 dark:border-dark-outline-variant/80 ${
                      isToday ? 'bg-light-primary/[0.025] dark:bg-dark-primary/[0.05]' : ''
                    }`}
                  >
                    {Array.from({ length: SLOT_COUNT }, (_, index) => {
                      const slotMinutes = index * SLOT_MINUTES;
                      const slotTime = minutesToTime(slotMinutes);
                      return (
                        <button
                          key={slotMinutes}
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={() => onOpenAddForDate(day.iso, slotTime)}
                          className="group absolute inset-x-0 flex items-start justify-center border-b border-transparent transition-colors hover:bg-light-primary/[0.06] focus-visible:bg-light-primary/[0.08] focus-visible:outline-none dark:hover:bg-dark-primary/[0.09] dark:focus-visible:bg-dark-primary/[0.12]"
                          style={{
                            top: (slotMinutes / 60) * HOUR_HEIGHT,
                            height: (SLOT_MINUTES / 60) * HOUR_HEIGHT,
                          }}
                        >
                          <span className="mt-0.5 hidden rounded bg-light-primary px-1 py-[1px] text-[9px] font-bold text-light-on-primary tabular-nums group-hover:inline dark:bg-dark-primary dark:text-dark-on-primary">
                            + {slotTime}
                          </span>
                        </button>
                      );
                    })}

                    {positioned.map((event) => (
                      <EventBlock
                        key={event.item.id}
                        event={event}
                        onToggle={() =>
                          onToggleItemDone(day.iso, event.item.id)
                        }
                        onRemove={() => onRemoveItem(day.iso, event.item.id)}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Current time indicator */}
            {todayInWeek && (
              <div
                className="pointer-events-none absolute inset-x-0 z-20"
                style={{ top: (nowMinutes / 60) * HOUR_HEIGHT }}
                aria-hidden="true"
              >
                <div className="relative h-px bg-light-error dark:bg-dark-error">
                  <span className="absolute -left-[3px] -top-[3px] h-[7px] w-[7px] rounded-full bg-light-error dark:bg-dark-error" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface EventBlockProps {
  event: PositionedEvent;
  onToggle: () => void;
  onRemove: () => void;
}

function EventBlock({ event, onToggle, onRemove }: EventBlockProps) {
  const { item, start, end, lane, lanes } = event;
  const height = Math.max(((end - start) / 60) * HOUR_HEIGHT - 2, 22);
  const widthPercent = 100 / lanes;
  const compact = height < 36;
  const isTimetable = item.kind === 'timetable';

  return (
    <div
      className="group absolute z-10 px-[2px]"
      style={{
        top: (start / 60) * HOUR_HEIGHT + 1,
        height,
        left: `${lane * widthPercent}%`,
        width: `${widthPercent}%`,
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        title={`${item.title} · ${minutesToTime(start)}`}
        className={`flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
          isTimetable
            ? 'border-light-primary bg-timetable-container text-on-timetable-container dark:border-dark-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container'
            : 'border-on-schedule-container bg-schedule-container text-on-schedule-container dark:border-dark-secondary dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
        } ${item.done ? 'opacity-55' : ''}`}
      >
        <span
          className={`truncate text-[11px] font-bold leading-[14px] ${
            item.done ? 'line-through' : ''
          }`}
        >
          {compact
            ? `${minutesToTime(start)} ${item.title}`
            : item.title}
        </span>
        {!compact && (
          <span className="mt-0.5 truncate text-[10px] leading-[13px] opacity-80 tabular-nums">
            {minutesToTime(start)}
            {item.meta ? ` · ${item.meta}` : ''}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={(event_) => {
          event_.stopPropagation();
          onRemove();
        }}
        aria-label={`${item.title} 삭제`}
        className="absolute right-1 top-1 hidden h-5 w-5 cursor-pointer items-center justify-center rounded bg-light-surface/85 text-light-on-surface-variant hover:text-light-error group-hover:flex focus-visible:flex focus-visible:outline-none dark:bg-dark-surface/85 dark:text-dark-on-surface-variant dark:hover:text-dark-error"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
