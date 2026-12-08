import React, { useState } from 'react';
import {
  formatDDayTag,
  formatFullKoreanDate,
  formatShortKoreanDate,
  getDayDifference,
  getMonthCalendarDays,
  getWeekDaysAround,
  getWeekOfMonthLabel,
  parseIsoDate,
  TODAY_ISO,
  type CalendarItem,
  type DDayEvent,
  type HomeMode,
  type TaskFilter,
} from '../types/planner';

interface CalendarViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  itemsByDate: Record<string, CalendarItem[]>;
  ddays: DDayEvent[];
  onToggleItemDone: (dateIso: string, itemId: string) => void;
  onRemoveItem: (dateIso: string, itemId: string) => void;
  onToggleDDayChecklist: (ddayId: string, checkId: string) => void;
  onAddDDay: (title: string, dateIso: string, priorityLabel: DDayEvent['priorityLabel']) => void;
  onOpenAddModal: () => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function CalendarView({
  selectedDate,
  onSelectDate,
  itemsByDate,
  ddays,
  onToggleItemDone,
  onRemoveItem,
  onToggleDDayChecklist,
  onAddDDay,
  onOpenAddModal,
}: CalendarViewProps) {
  const initialParsed = parseIsoDate(selectedDate);
  const [viewYear, setViewYear] = useState(initialParsed.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialParsed.getMonth());
  const [homeMode, setHomeMode] = useState<HomeMode>('daily');
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [expandedDDayId, setExpandedDDayId] = useState<string | null>(null);
  const [showNewDDayForm, setShowNewDDayForm] = useState(false);
  const [newDDayTitle, setNewDDayTitle] = useState('');
  const [newDDayDate, setNewDDayDate] = useState('2026-12-20');
  const [newDDayPriority, setNewDDayPriority] =
    useState<DDayEvent['priorityLabel']>('중요');

  const monthCells = getMonthCalendarDays(viewYear, viewMonth);
  const selectedDayTitle = formatFullKoreanDate(selectedDate);
  const selectedDayItems = itemsByDate[selectedDate] || [];

  const timetableCount = selectedDayItems.filter(
    (i) => i.kind === 'timetable'
  ).length;
  const scheduleCount = selectedDayItems.filter(
    (i) => i.kind === 'schedule'
  ).length;

  const filteredItems = selectedDayItems.filter((item) => {
    if (activeFilter === 'all') return true;
    return item.kind === activeFilter;
  });

  // Compute weekly summary for the hero subtitle
  const weekDays = getWeekDaysAround(selectedDate);
  const weekItems = weekDays.flatMap((d) => itemsByDate[d.iso] || []);
  const weekTimetableCount = weekItems.filter(
    (i) => i.kind === 'timetable'
  ).length;
  const weekScheduleCount = weekItems.filter(
    (i) => i.kind === 'schedule'
  ).length;

  // Sort D-days by closest upcoming date
  const sortedDDays = [...ddays].sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso)
  );
  const imminentDDay =
    sortedDDays.find((d) => getDayDifference(TODAY_ISO, d.dateIso) >= 0) ||
    sortedDDays[0];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleCreateDDay = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDDayTitle.trim();
    if (!trimmed) return;
    onAddDDay(trimmed, newDDayDate, newDDayPriority);
    setNewDDayTitle('');
    setShowNewDDayForm(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Editorial Dark Hero Band */}
      <header className="bg-spotlight dark:bg-dark-surface text-on-spotlight px-5 pt-5 pb-6 rounded-b-xl lg:rounded-xl border border-transparent dark:border-dark-outline-variant shadow-sm">
        {/* Top Bar: Today Pill + Daily/D-Day Switch Toggle */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                const t = parseIsoDate(TODAY_ISO);
                setViewYear(t.getFullYear());
                setViewMonth(t.getMonth());
                onSelectDate(TODAY_ISO);
              }}
              className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90"
            >
              오늘 12/8
            </button>
            <span className="text-[13px] leading-[18px] text-on-spotlight-muted tabular-nums whitespace-nowrap truncate">
              2026년 화요일
            </span>
          </div>

          {/* Switch Toggle: 일일 할 일 vs 디데이 */}
          <div
            role="tablist"
            aria-label="일일 할 일 / 디데이 전환"
            className="inline-flex items-center p-1 rounded-lg bg-dark-surface-container-high shrink-0"
          >
            <button
              role="tab"
              aria-selected={homeMode === 'daily'}
              type="button"
              onClick={() => setHomeMode('daily')}
              className={`px-3 py-1 rounded-md text-[12px] leading-4 font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                homeMode === 'daily'
                  ? 'bg-light-surface text-light-on-surface shadow-sm'
                  : 'text-on-spotlight-muted hover:text-on-spotlight'
              }`}
            >
              일일 할 일
            </button>
            <button
              role="tab"
              aria-selected={homeMode === 'dday'}
              type="button"
              onClick={() => setHomeMode('dday')}
              className={`px-3 py-1 rounded-md text-[12px] leading-4 font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                homeMode === 'dday'
                  ? 'bg-light-surface text-light-on-surface shadow-sm'
                  : 'text-on-spotlight-muted hover:text-on-spotlight'
              }`}
            >
              디데이
            </button>
          </div>
        </div>

        {/* Month Display + Month Arrows */}
        <div className="flex items-end justify-between gap-3 mb-3">
          <div>
            <h1 className="text-[28px] lg:text-[32px] leading-[34px] font-extrabold tracking-[-0.4px] text-on-spotlight tabular-nums">
              {viewMonth + 1}월
            </h1>
            <p className="text-[13px] leading-[18px] text-on-spotlight-muted tabular-nums mt-0.5">
              이번 주 시간표 {weekTimetableCount}개 · 일정 {weekScheduleCount}개
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="이전 달"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-dark-surface-container text-on-spotlight transition-colors duration-150 hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="다음 달"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-dark-surface-container text-on-spotlight transition-colors duration-150 hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {/* Imminent D-Day Banner inside Hero */}
        {imminentDDay && (
          <button
            type="button"
            onClick={() => {
              setHomeMode('dday');
              onSelectDate(imminentDDay.dateIso);
            }}
            className="w-full rounded-lg bg-amber-container px-3 py-2 flex items-center justify-between gap-2 text-left hover:opacity-95 transition-opacity cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-full bg-spotlight text-on-spotlight text-[12px] leading-4 font-semibold tabular-nums shrink-0">
                {formatDDayTag(getDayDifference(TODAY_ISO, imminentDDay.dateIso))}
              </span>
              <span className="text-[12px] leading-4 font-semibold text-on-amber-container truncate">
                {imminentDDay.title} 마감 임박
              </span>
            </div>
            <span className="text-[12px] leading-4 font-semibold text-on-amber-container tabular-nums shrink-0">
              {formatShortKoreanDate(imminentDDay.dateIso)}
            </span>
          </button>
        )}
      </header>

      {/* Main Content Area: Monthly Calendar + Selected Day / D-Day Panels */}
      <div className="px-5 lg:px-0 flex flex-col lg:grid lg:grid-cols-12 lg:items-start gap-5">
        {/* Default Monthly Calendar Card */}
        <section
          aria-label="월간 캘린더"
          className="lg:col-span-6 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 shadow-sm"
        >
          <div className="grid grid-cols-7 text-center mb-2">
            {WEEKDAYS.map((day, idx) => (
              <span
                key={day}
                className={`text-[12px] leading-4 font-semibold ${
                  idx === 0
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {monthCells.map((cell) => {
              const isSelected = cell.inCurrentMonth && cell.iso === selectedDate;
              const dayItems = itemsByDate[cell.iso] || [];
              const hasTimetable = dayItems.some((i) => i.kind === 'timetable');
              const hasSchedule = dayItems.some((i) => i.kind === 'schedule');
              const dayDDay = ddays.find((d) => d.dateIso === cell.iso);
              const isDdayHighlight =
                homeMode === 'dday' &&
                cell.inCurrentMonth &&
                dayDDay &&
                (dayDDay.priorityLabel === '임박' ||
                  dayDDay.priorityLabel === '중요');

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={!cell.inCurrentMonth}
                  onClick={() => onSelectDate(cell.iso)}
                  aria-label={`${formatFullKoreanDate(cell.iso)}`}
                  aria-pressed={isSelected}
                  className="flex flex-col items-center justify-center py-1 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary cursor-pointer disabled:cursor-default"
                >
                  <span
                    className={`w-8 h-8 inline-flex items-center justify-center rounded-full tabular-nums text-[15px] leading-[22px] ${
                      !cell.inCurrentMonth
                        ? 'text-light-on-surface-variant/45 dark:text-dark-on-surface-variant/40 font-medium'
                        : isSelected
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-bold'
                          : isDdayHighlight
                            ? 'bg-spotlight dark:bg-dark-surface-container-high text-on-spotlight font-bold'
                            : 'text-light-on-surface dark:text-dark-on-surface font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  <div className="h-2 flex items-center justify-center gap-1 mt-0.5">
                    {cell.inCurrentMonth && homeMode === 'daily' && (
                      <>
                        {hasTimetable && (
                          <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary" />
                        )}
                        {hasSchedule && (
                          <span className="w-1.5 h-1.5 rounded-full bg-on-schedule-container dark:bg-dark-secondary" />
                        )}
                      </>
                    )}
                    {cell.inCurrentMonth && homeMode === 'dday' && dayDDay && (
                      <span className="w-1.5 h-1.5 rounded-full bg-on-amber-container dark:bg-dark-tertiary" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend Bar */}
          <div className="mt-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[12px] leading-4 font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary" />
                시간표
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] leading-4 font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-1.5 h-1.5 rounded-full bg-on-schedule-container dark:bg-dark-secondary" />
                일정
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] leading-4 font-semibold text-on-amber-container dark:text-dark-tertiary">
              <span className="w-1.5 h-1.5 rounded-full bg-on-amber-container dark:bg-dark-tertiary" />
              디데이
            </span>
          </div>
        </section>

        {/* Right / Bottom Panel */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {homeMode === 'daily' ? (
            <div className="flex flex-col gap-4">
              {/* Category Filter Chips */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: '전체' },
                      { id: 'timetable', label: '시간표' },
                      { id: 'schedule', label: '일정' },
                    ] as { id: TaskFilter; label: string }[]
                  ).map((chip) => {
                    const active = activeFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setActiveFilter(chip.id)}
                        className={`px-3 py-1 rounded-full text-[12px] leading-4 font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                  {getWeekOfMonthLabel(selectedDate)}
                </span>
              </div>

              {/* Selected Day Schedule & Timetable Card */}
              <article className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm">
                <header className="flex items-center justify-between mb-3 gap-2">
                  <div>
                    <h2 className="text-[16px] leading-6 font-bold tracking-[-0.1px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {selectedDayTitle}
                    </h2>
                    <p className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      시간표 {timetableCount}개 · 일정 {scheduleCount}개
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAddModal}
                    className="inline-flex items-center gap-1 text-[14px] leading-5 font-bold text-light-primary dark:text-dark-primary hover:opacity-80 cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] px-2"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                    <span>할 일 추가</span>
                  </button>
                </header>

                {filteredItems.length === 0 ? (
                  <p className="py-6 text-center text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    등록된 일정이 없습니다. 우측 상단의 &lsquo;+ 할 일 추가&rsquo;를 눌러보세요.
                  </p>
                ) : (
                  <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums pt-0.5 shrink-0">
                            {item.time}
                          </span>

                          <div className="flex flex-col gap-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[12px] leading-4 font-semibold shrink-0 ${
                                  item.kind === 'timetable'
                                    ? 'bg-timetable-container dark:bg-dark-primary-container text-on-timetable-container dark:text-dark-on-primary-container'
                                    : 'bg-schedule-container dark:bg-dark-secondary-container text-on-schedule-container dark:text-dark-on-secondary-container'
                                }`}
                              >
                                {item.kind === 'timetable' ? '시간표' : '일정'}
                              </span>
                              <span
                                className={`text-[15px] leading-[22px] font-medium ${
                                  item.done
                                    ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                                    : 'text-light-on-surface dark:text-dark-on-surface'
                                }`}
                              >
                                {item.title}
                              </span>
                            </div>

                            {item.meta && (
                              <span className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {item.meta}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.reminder && (
                            <span className="px-2 py-1 rounded-full bg-amber-container text-on-amber-container text-[12px] leading-4 font-semibold tabular-nums whitespace-nowrap">
                              {item.reminder}
                            </span>
                          )}

                          {item.kind === 'schedule' && (
                            <button
                              type="button"
                              onClick={() => onToggleItemDone(selectedDate, item.id)}
                              aria-label={`${item.title} 완료 표시`}
                              aria-pressed={item.done}
                              className={`w-6 h-6 rounded-sm inline-flex items-center justify-center cursor-pointer transition-colors ${
                                item.done
                                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                                  : 'border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-transparent'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                check
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onRemoveItem(selectedDate, item.id)}
                            aria-label={`${item.title} 삭제`}
                            className="w-7 h-7 rounded-md inline-flex items-center justify-center text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70 hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              close
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </div>
          ) : (
            /* PANEL 2: D-Day Planner Mode */
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  주요 디데이 {sortedDDays.length}개
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewDDayForm((v) => !v)}
                  className="inline-flex items-center gap-1 text-[13px] font-bold text-light-primary dark:text-dark-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showNewDDayForm ? 'close' : 'add'}
                  </span>
                  <span>{showNewDDayForm ? '닫기' : '디데이 추가'}</span>
                </button>
              </div>

              {showNewDDayForm && (
                <form
                  onSubmit={handleCreateDDay}
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3"
                >
                  <input
                    type="text"
                    value={newDDayTitle}
                    onChange={(e) => setNewDDayTitle(e.target.value)}
                    placeholder="디데이 제목 (예: 프로젝트 데모 데이)"
                    aria-label="디데이 제목"
                    className="w-full min-h-[42px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={newDDayDate}
                      onChange={(e) => setNewDDayDate(e.target.value)}
                      aria-label="목표 날짜"
                      className="min-h-[42px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface"
                    />
                    <select
                      value={newDDayPriority}
                      onChange={(e) =>
                        setNewDDayPriority(
                          e.target.value as DDayEvent['priorityLabel']
                        )
                      }
                      aria-label="중요도"
                      className="min-h-[42px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface"
                    >
                      <option value="임박">임박</option>
                      <option value="중요">중요</option>
                      <option value="예정">예정</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-bold cursor-pointer"
                  >
                    디데이 등록
                  </button>
                </form>
              )}

              {sortedDDays.map((dday) => {
                const diff = getDayDifference(TODAY_ISO, dday.dateIso);
                const dTag = formatDDayTag(diff);
                const isExpanded = expandedDDayId === dday.id;
                const remainingText =
                  diff === 0
                    ? '오늘 마감이에요'
                    : diff > 0
                      ? `${diff}일 남았어요`
                      : `${Math.abs(diff)}일 지났어요`;

                return (
                  <article
                    key={dday.id}
                    className="rounded-xl bg-spotlight dark:bg-dark-surface border border-transparent dark:border-dark-outline-variant text-on-spotlight p-5 shadow-sm"
                  >
                    <header className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[12px] leading-4 font-semibold shrink-0 ${
                            dday.priorityLabel === '임박'
                              ? 'bg-amber-container text-on-amber-container'
                              : dday.priorityLabel === '중요'
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-dark-surface-container-high text-on-spotlight'
                          }`}
                        >
                          {dday.priorityLabel}
                        </span>
                        <h2 className="text-[16px] leading-6 font-bold text-on-spotlight truncate">
                          {dday.title}
                        </h2>
                      </div>
                      <span className="text-[13px] leading-[18px] text-on-spotlight-muted tabular-nums shrink-0">
                        {formatFullKoreanDate(dday.dateIso)}
                      </span>
                    </header>

                    <div className="flex items-baseline justify-between mb-4">
                      <p className="text-[28px] leading-[34px] font-extrabold tracking-[-0.4px] text-on-spotlight tabular-nums">
                        {remainingText}
                      </p>
                      <span className="text-[16px] leading-6 font-bold text-on-spotlight-muted tabular-nums">
                        {dTag}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="mb-4 pt-3 border-t border-dark-outline-variant flex flex-col gap-2">
                        {dday.checklist.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onToggleDDayChecklist(dday.id, c.id)}
                            className="flex items-center gap-2 text-left py-1 cursor-pointer"
                          >
                            <span
                              className={`material-symbols-outlined text-[18px] shrink-0 ${
                                c.done
                                  ? 'material-symbols-filled text-amber-container'
                                  : 'text-on-spotlight-muted'
                              }`}
                              aria-hidden="true"
                            >
                              {c.done
                                ? 'check_box'
                                : 'check_box_outline_blank'}
                            </span>
                            <span
                              className={`text-[13px] ${
                                c.done
                                  ? 'line-through text-on-spotlight-muted'
                                  : 'text-on-spotlight'
                              }`}
                            >
                              {c.text}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <footer>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDDayId(isExpanded ? null : dday.id)
                        }
                        className="w-full min-h-[44px] py-2.5 rounded-md bg-light-surface text-light-on-surface text-[14px] leading-5 font-bold transition-colors duration-150 hover:bg-light-surface-container-low cursor-pointer"
                      >
                        {isExpanded
                          ? '체크리스트 접기'
                          : dday.priorityLabel === '임박'
                            ? '마감 체크리스트 열기'
                            : '준비 체크리스트 열기'}
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
