import React, { useEffect, useState } from 'react';
import {
  formatDDayTag,
  formatFullKoreanDate,
  getDayDifference,
  type CalendarItem,
  type DDayEvent,
} from '../types/planner';
import { getTodayIso, parseTimeToMinutes } from '../utils/time';

interface DayPanelProps {
  selectedDate: string;
  items: CalendarItem[];
  ddays: DDayEvent[];
  onOpenAddModal: () => void;
  onToggleItemDone: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onToggleDDayChecklist: (ddayId: string, checkId: string) => void;
  onAddDDay: (
    title: string,
    dateIso: string,
    priorityLabel: DDayEvent['priorityLabel']
  ) => void;
}

/**
 * Selected-day task list plus D-Day tracking, rendered inside the sidebar
 * (and inside the mobile drawer).
 */
export function DayPanel({
  selectedDate,
  items,
  ddays,
  onOpenAddModal,
  onToggleItemDone,
  onRemoveItem,
  onToggleDDayChecklist,
  onAddDDay,
}: DayPanelProps) {
  const [expandedDDayId, setExpandedDDayId] = useState<string | null>(null);
  const [showNewDDayForm, setShowNewDDayForm] = useState(false);
  const [newDDayTitle, setNewDDayTitle] = useState('');
  const [newDDayDate, setNewDDayDate] = useState(selectedDate);
  const [newDDayPriority, setNewDDayPriority] =
    useState<DDayEvent['priorityLabel']>('예정');

  const todayIso = getTodayIso();
  const sortedItems = [...items].sort(
    (a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time)
  );
  const sortedDDays = [...ddays].sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso)
  );

  useEffect(() => {
    setNewDDayDate(selectedDate);
  }, [selectedDate]);

  const handleCreateDDay = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newDDayTitle.trim();
    if (!trimmed) return;
    onAddDDay(trimmed, newDDayDate, newDDayPriority);
    setNewDDayTitle('');
    setShowNewDDayForm(false);
  };

  return (
    <div className="flex flex-col">
      {/* Selected day tasks */}
      <section className="px-3 pb-3 pt-2">
        <header className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[13px] font-bold text-light-on-surface tabular-nums dark:text-dark-on-surface">
              {formatFullKoreanDate(selectedDate)}
            </h3>
            <p className="text-[11px] text-light-on-surface-variant tabular-nums dark:text-dark-on-surface-variant">
              일정 {sortedItems.length}개
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            aria-label="할 일 추가"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
          </button>
        </header>

        {sortedItems.length === 0 ? (
          <p className="py-3 text-center text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            이 날의 일정이 없습니다.
          </p>
        ) : (
          <ul className="mt-1.5 flex flex-col">
            {sortedItems.map((item) => (
              <li
                key={item.id}
                className="group flex items-center gap-1.5 rounded-md px-1 py-1.5 transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                <button
                  type="button"
                  onClick={() => onToggleItemDone(item.id)}
                  aria-pressed={item.done}
                  aria-label={`${item.title} 완료 전환`}
                  className="shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  <span
                    className={`material-symbols-outlined block text-[16px] ${
                      item.done
                        ? 'material-symbols-filled text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70'
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>

                <span className="w-[34px] shrink-0 text-[10px] font-medium text-light-on-surface-variant tabular-nums dark:text-dark-on-surface-variant">
                  {item.time}
                </span>

                <span
                  className={`min-w-0 flex-1 truncate text-[12px] font-medium ${
                    item.done
                      ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                  title={item.title}
                >
                  {item.title}
                </span>

                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    item.kind === 'timetable'
                      ? 'bg-light-primary dark:bg-dark-primary'
                      : 'bg-on-schedule-container dark:bg-dark-secondary'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`${item.title} 삭제`}
                  className="shrink-0 cursor-pointer rounded text-light-on-surface-variant/60 opacity-0 transition-opacity hover:text-light-error group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none dark:text-dark-on-surface-variant/60 dark:hover:text-dark-error"
                >
                  <span className="material-symbols-outlined block text-[14px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* D-Day tracker */}
      <section className="border-t border-light-outline-variant px-3 pb-4 pt-2.5 dark:border-dark-outline-variant">
        <header className="flex items-center justify-between gap-2">
          <h3 className="text-[12px] font-bold text-light-on-surface dark:text-dark-on-surface">
            디데이
          </h3>
          <button
            type="button"
            onClick={() => setShowNewDDayForm((value) => !value)}
            aria-label={showNewDDayForm ? '디데이 추가 닫기' : '디데이 추가'}
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {showNewDDayForm ? 'close' : 'add'}
            </span>
          </button>
        </header>

        {showNewDDayForm && (
          <form
            onSubmit={handleCreateDDay}
            className="mt-2 flex flex-col gap-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-low p-2 dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <input
              type="text"
              value={newDDayTitle}
              onChange={(event) => setNewDDayTitle(event.target.value)}
              placeholder="디데이 제목"
              aria-label="디데이 제목"
              className="min-h-[34px] w-full rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface dark:focus:border-dark-primary"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="date"
                value={newDDayDate}
                onChange={(event) => setNewDDayDate(event.target.value)}
                aria-label="디데이 날짜"
                className="min-h-[34px] w-full rounded border border-light-outline-variant bg-light-surface px-1.5 py-1 text-[11px] text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface dark:focus:border-dark-primary"
              />
              <select
                value={newDDayPriority}
                onChange={(event) =>
                  setNewDDayPriority(
                    event.target.value as DDayEvent['priorityLabel']
                  )
                }
                aria-label="디데이 중요도"
                className="min-h-[34px] w-full rounded border border-light-outline-variant bg-light-surface px-1 py-1 text-[11px] text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface dark:focus:border-dark-primary"
              >
                <option value="임박">임박</option>
                <option value="중요">중요</option>
                <option value="예정">예정</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[32px] cursor-pointer rounded bg-light-primary text-[12px] font-bold text-light-on-primary transition-opacity hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
            >
              디데이 등록
            </button>
          </form>
        )}

        <ul className="mt-1.5 flex flex-col gap-1">
          {sortedDDays.map((dday) => {
            const diff = getDayDifference(todayIso, dday.dateIso);
            const isExpanded = expandedDDayId === dday.id;
            const isPast = diff < 0;

            return (
              <li
                key={dday.id}
                className={`rounded-md border p-1.5 ${
                  isPast
                    ? 'border-light-outline-variant/60 bg-light-surface-container-low/60 dark:border-dark-outline-variant/60 dark:bg-dark-surface-container-low/60'
                    : 'border-light-outline-variant bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container-low'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedDDayId(isExpanded ? null : dday.id)
                  }
                  aria-expanded={isExpanded}
                  className="flex w-full cursor-pointer items-center gap-1.5 text-left focus-visible:outline-none"
                >
                  <span
                    className={`shrink-0 rounded px-1 py-[1px] text-[9px] font-bold tabular-nums ${
                      dday.priorityLabel === '임박'
                        ? 'bg-amber-container text-on-amber-container'
                        : dday.priorityLabel === '중요'
                          ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                          : 'bg-light-surface-container-high text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {formatDDayTag(diff)}
                  </span>
                  <span
                    className={`min-w-0 flex-1 truncate text-[11px] font-semibold ${
                      isPast
                        ? 'text-light-on-surface-variant line-through dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                    title={dday.title}
                  >
                    {dday.title}
                  </span>
                  <span className="shrink-0 text-[9px] text-light-on-surface-variant tabular-nums dark:text-dark-on-surface-variant">
                    {dday.dateIso.slice(5).replace('-', '.')}
                  </span>
                </button>

                {isExpanded && (
                  <ul className="mt-1.5 flex flex-col gap-1 border-t border-light-outline-variant pt-1.5 dark:border-dark-outline-variant">
                    {dday.checklist.map((check) => (
                      <li key={check.id}>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleDDayChecklist(dday.id, check.id)
                          }
                          className="flex w-full cursor-pointer items-start gap-1 text-left"
                        >
                          <span
                            className={`material-symbols-outlined mt-[1px] shrink-0 text-[13px] ${
                              check.done
                                ? 'material-symbols-filled text-light-primary dark:text-dark-primary'
                                : 'text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70'
                            }`}
                            aria-hidden="true"
                          >
                            {check.done ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span
                            className={`text-[11px] leading-[15px] ${
                              check.done
                                ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                : 'text-light-on-surface dark:text-dark-on-surface'
                            }`}
                          >
                            {check.text}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
