import {
  getWeekDaysAround,
  type CalendarItem,
} from '../types/planner';

interface WeeklyViewProps {
  selectedDate: string;
  itemsByDate: Record<string, CalendarItem[]>;
  onOpenAddModalForDate: (dateIso: string) => void;
  onToggleComplete: (dateIso: string, itemId: string) => void;
  onRemoveItem: (dateIso: string, itemId: string) => void;
  onMoveItem: (fromDate: string, toDate: string, itemId: string) => void;
}

export function WeeklyView({
  selectedDate,
  itemsByDate,
  onOpenAddModalForDate,
  onToggleComplete,
  onRemoveItem,
  onMoveItem,
}: WeeklyViewProps) {
  const weekDays = getWeekDaysAround(selectedDate);
  const allItems = weekDays.flatMap((d) => itemsByDate[d.iso] || []);
  const scheduleItems = allItems.filter((i) => i.kind === 'schedule');
  const completedCount = scheduleItems.filter((t) => t.done).length;
  const completionRate =
    scheduleItems.length > 0
      ? Math.round((completedCount / scheduleItems.length) * 100)
      : 0;

  return (
    <div className="px-5 lg:px-0 pt-5 lg:pt-0 flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <p className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {weekDays[0].shortLabel} ~ {weekDays[6].shortLabel}
        </p>
        <h1 className="text-[24px] lg:text-[28px] leading-8 font-bold tracking-[-0.3px] text-light-on-surface dark:text-dark-on-surface">
          주간 배정 플래너
        </h1>
      </header>

      <article className="rounded-xl bg-timetable-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] leading-4 font-semibold text-on-timetable-container dark:text-dark-primary">
            주간 현황
          </span>
          <h2 className="text-[20px] leading-7 font-bold text-light-on-surface dark:text-dark-on-surface">
            이번 주 시간표 및 일정
          </h2>
        </div>

        <div className="flex items-center gap-6 tabular-nums">
          <div className="flex flex-col">
            <span className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              전체 항목
            </span>
            <span className="text-[20px] leading-7 font-bold text-light-on-surface dark:text-dark-on-surface">
              {allItems.length}개
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              일정 완료
            </span>
            <span className="text-[20px] leading-7 font-bold text-on-schedule-container dark:text-dark-primary">
              {completedCount}개
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              달성률
            </span>
            <span className="text-[20px] leading-7 font-bold text-light-primary dark:text-dark-primary">
              {completionRate}%
            </span>
          </div>
        </div>
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {weekDays.map((day) => {
          const dayItems = itemsByDate[day.iso] || [];
          const isCurrent = day.iso === selectedDate;

          return (
            <article
              key={day.iso}
              className={`rounded-xl bg-light-surface dark:bg-dark-surface border p-5 shadow-sm flex flex-col gap-3 ${
                isCurrent
                  ? 'border-light-primary dark:border-dark-primary'
                  : 'border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-[16px] leading-6 font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums truncate">
                    {day.fullLabel}
                  </h3>
                  <span className="text-[12px] leading-4 font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                    · {dayItems.length}개
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAddModalForDate(day.iso)}
                  className="min-h-[36px] px-3 py-1.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-[12px] leading-4 font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  + 할 일 추가
                </button>
              </header>

              {dayItems.length === 0 ? (
                <p className="py-4 text-center text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  등록된 일정이 없습니다.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {dayItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-2 min-h-[48px]"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleComplete(day.iso, item.id)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            item.kind === 'timetable'
                              ? 'bg-timetable-container dark:bg-dark-primary-container text-on-timetable-container dark:text-dark-on-primary-container'
                              : 'bg-schedule-container dark:bg-dark-secondary-container text-on-schedule-container dark:text-dark-on-secondary-container'
                          }`}
                        >
                          {item.kind === 'timetable' ? '시간표' : '일정'}
                        </span>
                        <span
                          className={`text-[15px] leading-[22px] font-medium truncate ${
                            item.done
                              ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {item.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <select
                          aria-label={`${item.title} 날짜 이동`}
                          value={day.iso}
                          onChange={(e) =>
                            onMoveItem(day.iso, e.target.value, item.id)
                          }
                          className="min-h-[36px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2 py-1 text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                        >
                          {weekDays.map((opt) => (
                            <option key={opt.iso} value={opt.iso}>
                              {opt.shortLabel}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(day.iso, item.id)}
                          aria-label={`${item.title} 삭제`}
                          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
