import React, { useState } from 'react';
import {
  formatFullKoreanDate,
  formatShortKoreanDate,
  getWeekDaysAround,
  type CalendarItem,
  type TeamMember,
} from '../types/planner';

interface ShareViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  itemsByDate: Record<string, CalendarItem[]>;
  teamMembers: TeamMember[];
  onToggleMemberVisibility: (memberId: string) => void;
  onAddTeamEventToMyCalendar: (dateIso: string, title: string, time?: string) => void;
}

export function ShareView({
  selectedDate,
  onSelectDate,
  itemsByDate,
  teamMembers,
  onToggleMemberVisibility,
  onAddTeamEventToMyCalendar,
}: ShareViewProps) {
  const [newTeamEvent, setNewTeamEvent] = useState('');
  const [newTeamTime, setNewTeamTime] = useState('15:00');
  const [copied, setCopied] = useState(false);

  const weekDays = getWeekDaysAround(selectedDate);
  const selectedDayLabel = formatFullKoreanDate(selectedDate);
  const myTasksForDay = itemsByDate[selectedDate] || [];
  const visibleMembers = teamMembers.filter((m) => m.visible);

  const buildShareText = (): string => {
    const lines = [`[팀 공유 캘린더 · ${selectedDayLabel}]`];
    lines.push('');
    lines.push(`■ 내 일정 (${myTasksForDay.length}개)`);
    if (myTasksForDay.length === 0) {
      lines.push('  - 등록된 일정 없음');
    } else {
      myTasksForDay.forEach((t) => {
        lines.push(
          `  ${t.done ? '[완료]' : '[예정]'} ${t.title} (${t.time})`
        );
      });
    }

    visibleMembers.forEach((member) => {
      const mTasks = member.tasksByDate[selectedDate] || [];
      lines.push('');
      lines.push(`■ ${member.name} · ${member.role} (${mTasks.length}개)`);
      if (mTasks.length === 0) {
        lines.push('  - 공유된 일정 없음');
      } else {
        mTasks.forEach((t) => {
          lines.push(`  - ${t.title}${t.timeLabel ? ` (${t.timeLabel})` : ''}`);
        });
      }
    });

    return lines.join('\n');
  };

  const handleCopySchedule = async () => {
    const text = buildShareText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateSharedEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTeamEvent.trim();
    if (!trimmed) return;
    onAddTeamEventToMyCalendar(selectedDate, trimmed, newTeamTime.trim() || '15:00');
    setNewTeamEvent('');
  };

  return (
    <div className="px-5 lg:px-0 pt-5 lg:pt-0 flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <p className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          팀원들과 일정을 공유하고 공통 일정을 맞춰보세요
        </p>
        <h1 className="text-[24px] lg:text-[28px] leading-8 font-bold tracking-[-0.3px] text-light-on-surface dark:text-dark-on-surface">
          팀 공유 캘린더
        </h1>
      </header>

      {/* Week Date Scroller + Team Member Filter */}
      <article className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[12px] leading-4 font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              {selectedDayLabel}
            </span>
            <h2 className="text-[18px] leading-6 font-bold text-light-on-surface dark:text-dark-on-surface">
              공유 일정 모아보기
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopySchedule}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? '공유 텍스트 복사됨' : '팀 일정 복사'}</span>
          </button>
        </header>

        {/* Horizontal 7-Day Selector */}
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const active = day.iso === selectedDate;
            const totalForDay =
              (itemsByDate[day.iso] || []).length +
              visibleMembers.reduce(
                (acc, m) => acc + (m.tasksByDate[day.iso] || []).length,
                0
              );

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => onSelectDate(day.iso)}
                className={`min-h-[52px] py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 tabular-nums transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-bold'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="text-[11px] leading-4">
                  {formatShortKoreanDate(day.iso).split(' ')[1]}
                </span>
                <span className="text-[13px] leading-4 font-bold">
                  {day.iso.slice(8)}
                </span>
                <span
                  className={`text-[10px] leading-3 ${
                    active
                      ? 'text-light-on-primary/85 dark:text-dark-on-primary/85'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {totalForDay}건
                </span>
              </button>
            );
          })}
        </div>

        {/* Team Member Visibility Toggles */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
            표시할 팀원
          </span>
          {teamMembers.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => onToggleMemberVisibility(member.id)}
              aria-pressed={member.visible}
              className={`min-h-[36px] inline-flex items-center gap-2 px-3 py-1 rounded-md text-[12px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                member.visible
                  ? 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: member.color,
                  opacity: member.visible ? 1 : 0.35,
                }}
              />
              <span>
                {member.name} · {member.role}
              </span>
            </button>
          ))}
        </div>
      </article>

      {/* Shared Day Grid: My Calendar + Visible Team Members */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-primary dark:border-dark-primary p-5 shadow-sm flex flex-col gap-3">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-light-primary dark:bg-dark-primary" />
              <h3 className="text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface">
                나 (내 캘린더)
              </h3>
            </div>
            <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              {myTasksForDay.length}개
            </span>
          </header>

          <form onSubmit={handleCreateSharedEvent} className="flex items-center gap-2">
            <input
              type="text"
              value={newTeamEvent}
              onChange={(e) => setNewTeamEvent(e.target.value)}
              placeholder="팀 공유 일정 추가 (예: 디자인 리뷰)"
              aria-label="팀 공유 일정 이름"
              className="flex-1 min-w-0 min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-1.5 text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={newTeamTime}
              onChange={(e) => setNewTeamTime(e.target.value)}
              aria-label="시간"
              className="w-20 min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2 py-1.5 text-[13px] text-center text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <button
              type="submit"
              className="min-h-[40px] px-3 py-1.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
            >
              등록
            </button>
          </form>

          {myTasksForDay.length === 0 ? (
            <p className="py-4 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selectedDayLabel}에 등록된 내 일정이 없습니다.
            </p>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {myTasksForDay.map((task) => (
                <div
                  key={task.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span
                    className={`text-[14px] font-medium truncate ${
                      task.done
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {task.time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>

        {visibleMembers.map((member) => {
          const memberTasks = member.tasksByDate[selectedDate] || [];

          return (
            <article
              key={member.id}
              className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col gap-3"
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: member.color }}
                  />
                  <h3 className="text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface">
                    {member.name}
                  </h3>
                  <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    · {member.role}
                  </span>
                </div>
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {memberTasks.length}개
                </span>
              </header>

              {memberTasks.length === 0 ? (
                <p className="py-4 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedDayLabel}에 공유된 일정이 없습니다.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {memberTasks.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.timeLabel || '시간 미정'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onAddTeamEventToMyCalendar(
                            selectedDate,
                            item.title,
                            item.timeLabel
                          )
                        }
                        className="min-h-[34px] px-2.5 py-1 rounded-md bg-schedule-container dark:bg-dark-secondary-container text-on-schedule-container dark:text-dark-on-secondary-container text-[12px] font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        내 일정에 담기
                      </button>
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
