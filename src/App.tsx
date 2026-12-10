import { useEffect, useRef, useState } from 'react';
import { AddTaskModal } from './components/AddTaskModal';
import { CalendarSidebar } from './components/CalendarSidebar';
import { SettingsView } from './components/SettingsView';
import { ShareView } from './components/ShareView';
import { TeamCalendarIcon } from './components/TeamCalendarIcon';
import { WeekCalendarView } from './components/WeekCalendarView';
import { WeeklyView } from './components/WeeklyView';
import {
  DEFAULT_DDAYS,
  DEFAULT_ITEMS_BY_DATE,
  DEFAULT_ROULETTE_POOL,
  DEFAULT_SETTINGS,
  DEFAULT_TEAM_MEMBERS,
  formatFullKoreanDate,
  TODAY_ISO,
  type AddModalMode,
  type CalendarItem,
  type DDayEvent,
  type NavTab,
  type PlannerSettings,
  type TaskKind,
  type TeamMember,
} from './types/planner';
import { playTickSound, playWinChime } from './utils/sound';

const STORAGE_KEYS = {
  itemsByDate: 'smart-planner-items-v3',
  ddays: 'smart-planner-ddays-v3',
  roulettePool: 'smart-planner-pool-v3',
  selectedDate: 'smart-planner-date-v3',
  settings: 'smart-planner-settings-v3',
  teamMembers: 'smart-planner-team-v3',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'calendar', label: '캘린더', icon: 'calendar_month' },
  { id: 'weekly', label: '주간', icon: 'date_range' },
  { id: 'share', label: '공유', icon: 'team_calendar' },
  { id: 'settings', label: '설정', icon: 'tune' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('calendar');
  const [tasksOpen, setTasksOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    loadFromStorage(STORAGE_KEYS.selectedDate, TODAY_ISO)
  );
  const [itemsByDate, setItemsByDate] = useState<Record<string, CalendarItem[]>>(
    () => loadFromStorage(STORAGE_KEYS.itemsByDate, DEFAULT_ITEMS_BY_DATE)
  );
  const [ddays, setDDays] = useState<DDayEvent[]>(() =>
    loadFromStorage(STORAGE_KEYS.ddays, DEFAULT_DDAYS)
  );
  const [roulettePool, setRoulettePool] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.roulettePool, DEFAULT_ROULETTE_POOL)
  );
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() =>
    loadFromStorage(STORAGE_KEYS.teamMembers, DEFAULT_TEAM_MEMBERS)
  );
  const [settings, setSettings] = useState<PlannerSettings>(() =>
    loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  // Add Task Modal state (Direct Input vs Optional Roulette)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalInitialMode, setAddModalInitialMode] =
    useState<AddModalMode>('direct');
  const [addModalInitialTime, setAddModalInitialTime] = useState<
    string | undefined
  >(undefined);
  const [currentWinner, setCurrentWinner] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const spinTimeoutRef = useRef<number | null>(null);
  const tickTimersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.itemsByDate,
        JSON.stringify(itemsByDate)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [itemsByDate]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ddays, JSON.stringify(ddays));
    } catch {
      // Ignore storage quota errors
    }
  }, [ddays]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.roulettePool,
        JSON.stringify(roulettePool)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [roulettePool]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.selectedDate,
        JSON.stringify(selectedDate)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedDate]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.teamMembers,
        JSON.stringify(teamMembers)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [teamMembers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
      tickTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const spinDurationMs = settings.fastSpin ? 1400 : 2800;

  const clearSpinTimers = () => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    tickTimersRef.current.forEach((id) => window.clearTimeout(id));
    tickTimersRef.current = [];
  };

  const handleSpin = () => {
    if (isSpinning || roulettePool.length === 0) return;

    clearSpinTimers();
    setIsSpinning(true);

    const winnerIdx = Math.floor(Math.random() * roulettePool.length);
    const sliceAngle = 360 / roulettePool.length;
    const targetSliceCenter = winnerIdx * sliceAngle + sliceAngle / 2;
    const extraSpins = 360 * (settings.fastSpin ? 3 : 5);
    const desiredMod = (360 - targetSliceCenter) % 360;
    const currentMod = rotation % 360;
    const delta = (desiredMod - currentMod + 360) % 360;

    setRotation(rotation + extraSpins + delta);

    if (settings.soundEnabled) {
      const tickCount = settings.fastSpin ? 9 : 16;
      for (let i = 0; i < tickCount; i += 1) {
        const progress = i / tickCount;
        const easedDelay =
          Math.pow(progress, 1.8) * (spinDurationMs * 0.92);
        const timerId = window.setTimeout(() => {
          playTickSound();
        }, easedDelay);
        tickTimersRef.current.push(timerId);
      }
    }

    spinTimeoutRef.current = window.setTimeout(() => {
      setCurrentWinner(roulettePool[winnerIdx] ?? roulettePool[0] ?? null);
      setIsSpinning(false);
      if (settings.soundEnabled) {
        playWinChime();
      }
    }, spinDurationMs + 50);
  };

  const handleAddDirect = (
    title: string,
    time: string,
    kind: TaskKind,
    meta?: string
  ) => {
    const newItem: CalendarItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time,
      title,
      meta,
      kind,
      done: false,
      source: 'direct',
    };
    setItemsByDate((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newItem],
    }));
  };

  const handleAssignWinner = (time: string) => {
    const chosen =
      currentWinner ||
      roulettePool[Math.floor(Math.random() * roulettePool.length)];
    if (!chosen) return;

    const newItem: CalendarItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time,
      title: chosen,
      kind: 'schedule',
      done: false,
      source: 'roulette',
    };

    setItemsByDate((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newItem],
    }));

    if (settings.removeAfterAssign && roulettePool.length > 2) {
      const idx = roulettePool.indexOf(chosen);
      if (idx !== -1) {
        setRoulettePool((prev) => prev.filter((_, i) => i !== idx));
      }
    }
  };

  const handleAddPoolTask = (title: string) => {
    setRoulettePool((prev) => [...prev, title]);
  };

  const handleRemovePoolTask = (index: number) => {
    if (roulettePool.length <= 2) return;
    setRoulettePool((prev) => prev.filter((_, i) => i !== index));
  };

  const handleToggleItemDone = (dateIso: string, itemId: string) => {
    setItemsByDate((prev) => ({
      ...prev,
      [dateIso]: (prev[dateIso] || []).map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const handleRemoveItem = (dateIso: string, itemId: string) => {
    setItemsByDate((prev) => ({
      ...prev,
      [dateIso]: (prev[dateIso] || []).filter((item) => item.id !== itemId),
    }));
  };

  const handleMoveItem = (
    fromDate: string,
    toDate: string,
    itemId: string
  ) => {
    if (fromDate === toDate) return;
    setItemsByDate((prev) => {
      const source = prev[fromDate] || [];
      const target = source.find((i) => i.id === itemId);
      if (!target) return prev;
      return {
        ...prev,
        [fromDate]: source.filter((i) => i.id !== itemId),
        [toDate]: [...(prev[toDate] || []), target],
      };
    });
  };

  const handleToggleDDayChecklist = (ddayId: string, checkId: string) => {
    setDDays((prev) =>
      prev.map((d) =>
        d.id === ddayId
          ? {
              ...d,
              checklist: d.checklist.map((c) =>
                c.id === checkId ? { ...c, done: !c.done } : c
              ),
            }
          : d
      )
    );
  };

  const handleAddDDay = (
    title: string,
    dateIso: string,
    priorityLabel: DDayEvent['priorityLabel']
  ) => {
    const newDDay: DDayEvent = {
      id: `dday-${Date.now()}`,
      title,
      dateIso,
      priorityLabel,
      checklist: [{ id: `chk-${Date.now()}`, text: '준비 사항 확인하기', done: false }],
    };
    setDDays((prev) => [...prev, newDDay]);
  };

  const handleToggleMemberVisibility = (memberId: string) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, visible: !m.visible } : m))
    );
  };

  const handleAddTeamEventToMyCalendar = (
    dateIso: string,
    title: string,
    time?: string
  ) => {
    const newItem: CalendarItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: time || '15:00',
      title,
      kind: 'schedule',
      done: false,
      source: 'team',
    };
    setItemsByDate((prev) => ({
      ...prev,
      [dateIso]: [...(prev[dateIso] || []), newItem],
    }));
  };

  const handleUpdateSettings = (patch: Partial<PlannerSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetAll = () => {
    setItemsByDate(DEFAULT_ITEMS_BY_DATE);
    setDDays(DEFAULT_DDAYS);
    setRoulettePool(DEFAULT_ROULETTE_POOL);
    setTeamMembers(DEFAULT_TEAM_MEMBERS);
    setSelectedDate(TODAY_ISO);
    setCurrentWinner(null);
    setRotation(0);
  };

  const handleClearAssigned = () => {
    setItemsByDate({});
  };

  const openAddModal = (
    dateIso?: string,
    mode: AddModalMode = 'direct',
    time?: string
  ) => {
    if (dateIso) setSelectedDate(dateIso);
    setAddModalInitialMode(mode);
    setAddModalInitialTime(time);
    setIsAddModalOpen(true);
  };

  const renderNavIcon = (icon: string, active: boolean, sizeClass: string) => {
    if (icon === 'team_calendar') {
      return <TeamCalendarIcon filled={active} className={sizeClass} />;
    }
    return (
      <span
        className={`material-symbols-outlined ${
          sizeClass === 'w-[18px] h-[18px]' ? 'text-[18px]' : 'text-[22px]'
        } ${active ? 'material-symbols-filled' : ''}`}
        aria-hidden="true"
      >
        {icon}
      </span>
    );
  };

  const sidebar = (
    <CalendarSidebar
      selectedDate={selectedDate}
      itemsByDate={itemsByDate}
      ddays={ddays}
      tasksOpen={tasksOpen}
      onToggleTasks={() => setTasksOpen((open) => !open)}
      onSelectDate={setSelectedDate}
      onOpenAddModal={() => openAddModal(selectedDate, 'direct')}
      onToggleItemDone={handleToggleItemDone}
      onRemoveItem={handleRemoveItem}
      onToggleDDayChecklist={handleToggleDDayChecklist}
      onAddDDay={handleAddDDay}
    />
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-light-background text-light-on-background dark:bg-dark-background dark:text-dark-on-background">
      {/* App bar */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-light-outline-variant bg-light-surface px-3 dark:border-dark-outline-variant dark:bg-dark-surface lg:px-4">
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className="flex min-w-0 cursor-pointer items-center gap-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              calendar_month
            </span>
          </span>
          <span className="truncate text-[15px] font-extrabold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            스마트 플래너
          </span>
        </button>

        <span className="hidden h-5 w-px bg-light-outline-variant dark:bg-dark-outline-variant sm:block" />
        <span className="hidden text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant sm:inline">
          {NAV_ITEMS.find((item) => item.id === activeTab)?.label}
        </span>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('calendar');
              setTasksOpen(true);
            }}
            aria-label="할 일 패널 열기"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:focus-visible:ring-dark-primary lg:hidden"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              checklist
            </span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 pb-16 lg:pb-0">
        {/* Desktop icon rail */}
        <nav
          aria-label="주 메뉴"
          className="hidden w-[56px] shrink-0 flex-col items-center gap-1 border-r border-light-outline-variant bg-light-surface py-3 dark:border-dark-outline-variant dark:bg-dark-surface lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'calendar') setTasksOpen(false);
                }}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                  active
                    ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container'
                }`}
              >
                {renderNavIcon(item.icon, active, 'w-[18px] h-[18px]')}
              </button>
            );
          })}

          <span className="my-1.5 h-px w-6 bg-light-outline-variant dark:bg-dark-outline-variant" />

          <button
            type="button"
            onClick={() => {
              setActiveTab('calendar');
              setTasksOpen((open) => !open);
            }}
            title="할 일 패널"
            aria-label="할 일 패널"
            aria-pressed={tasksOpen}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
              tasksOpen
                ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                : 'text-light-on-surface-variant hover:bg-light-surface-container dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              checklist
            </span>
          </button>
        </nav>

        {/* Desktop sidebar: mini month + collapsible tasks */}
        {activeTab === 'calendar' && (
          <aside
            aria-label="캘린더 사이드바"
            className="hidden w-[272px] shrink-0 flex-col overflow-y-auto border-r border-light-outline-variant bg-light-surface dark:border-dark-outline-variant dark:bg-dark-surface lg:flex"
          >
            {sidebar}
          </aside>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {activeTab === 'calendar' && (
            <WeekCalendarView
              selectedDate={selectedDate}
              itemsByDate={itemsByDate}
              ddays={ddays}
              onSelectDate={setSelectedDate}
              onOpenAddForDate={(dateIso, time) =>
                openAddModal(dateIso, 'direct', time)
              }
              onToggleItemDone={handleToggleItemDone}
              onRemoveItem={handleRemoveItem}
            />
          )}

          {activeTab === 'weekly' && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-5xl px-5 py-5 lg:px-8">
                <WeeklyView
                  selectedDate={selectedDate}
                  itemsByDate={itemsByDate}
                  onOpenAddModalForDate={(dateIso) =>
                    openAddModal(dateIso, 'direct')
                  }
                  onToggleComplete={handleToggleItemDone}
                  onRemoveItem={handleRemoveItem}
                  onMoveItem={handleMoveItem}
                />
              </div>
            </div>
          )}

          {activeTab === 'share' && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-5xl px-5 py-5 lg:px-8">
                <ShareView
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  itemsByDate={itemsByDate}
                  teamMembers={teamMembers}
                  onToggleMemberVisibility={handleToggleMemberVisibility}
                  onAddTeamEventToMyCalendar={handleAddTeamEventToMyCalendar}
                />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-5xl px-5 py-5 lg:px-8">
                <SettingsView
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onResetAll={handleResetAll}
                  onClearAssigned={handleClearAssigned}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-light-outline-variant bg-light-surface/95 backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface/95 lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'calendar') setTasksOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
                }`}
              >
                {renderNavIcon(item.icon, active, 'w-[22px] h-[22px]')}
                <span className="text-[11px] font-semibold leading-4">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile drawer: mini month + tasks */}
      {tasksOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="할 일 및 디데이 패널"
        >
          <div
            className="absolute inset-0 bg-spotlight/50 backdrop-blur-[1px]"
            onClick={() => setTasksOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[300px] max-w-[86vw] flex-col overflow-y-auto border-r border-light-outline-variant bg-light-surface shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface">
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-light-outline-variant px-3 dark:border-dark-outline-variant">
              <span className="text-[13px] font-bold text-light-on-surface dark:text-dark-on-surface">
                캘린더
              </span>
              <button
                type="button"
                onClick={() => setTasksOpen(false)}
                aria-label="패널 닫기"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-light-on-surface-variant hover:bg-light-surface-container dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <CalendarSidebar
              selectedDate={selectedDate}
              itemsByDate={itemsByDate}
              ddays={ddays}
              tasksOpen={tasksOpen}
              onToggleTasks={() => setTasksOpen((open) => !open)}
              onSelectDate={(iso) => {
                setSelectedDate(iso);
                setTasksOpen(false);
              }}
              onOpenAddModal={() => openAddModal(selectedDate, 'direct')}
              onToggleItemDone={handleToggleItemDone}
              onRemoveItem={handleRemoveItem}
              onToggleDDayChecklist={handleToggleDDayChecklist}
              onAddDDay={handleAddDDay}
            />
          </aside>
        </div>
      )}

      {/* Add Task Modal (Direct Input vs Fun Roulette) */}
      <AddTaskModal
        isOpen={isAddModalOpen}
        selectedDateLabel={formatFullKoreanDate(selectedDate)}
        initialMode={addModalInitialMode}
        initialTime={addModalInitialTime}
        roulettePool={roulettePool}
        isSpinning={isSpinning}
        rotation={rotation}
        spinDurationMs={spinDurationMs}
        winner={currentWinner}
        onClose={() => setIsAddModalOpen(false)}
        onAddDirect={handleAddDirect}
        onAddPoolTask={handleAddPoolTask}
        onRemovePoolTask={handleRemovePoolTask}
        onSpin={handleSpin}
        onAssignWinner={handleAssignWinner}
      />
    </div>
  );
}
