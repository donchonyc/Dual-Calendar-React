import { useEffect, useRef, useState } from 'react';
import { AddTaskModal } from './components/AddTaskModal';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { ShareView } from './components/ShareView';
import { TeamCalendarIcon } from './components/TeamCalendarIcon';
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

  const openAddModal = (dateIso?: string, mode: AddModalMode = 'direct') => {
    if (dateIso) setSelectedDate(dateIso);
    setAddModalInitialMode(mode);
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

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Desktop Top Navigation Bar */}
      <header className="hidden lg:block sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className="text-[18px] font-extrabold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 cursor-pointer"
          >
            스마트 플래너
          </button>

          <nav aria-label="주 메뉴" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {renderNavIcon(item.icon, active, 'w-[18px] h-[18px]')}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => openAddModal(selectedDate, 'direct')}
            className="min-h-[40px] px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            + 할 일 추가
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-md lg:max-w-5xl mx-auto pb-24 lg:px-6 lg:py-6">
        {activeTab === 'calendar' && (
          <CalendarView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            itemsByDate={itemsByDate}
            ddays={ddays}
            onToggleItemDone={handleToggleItemDone}
            onRemoveItem={handleRemoveItem}
            onToggleDDayChecklist={handleToggleDDayChecklist}
            onAddDDay={handleAddDDay}
            onOpenAddModal={() => openAddModal(selectedDate, 'direct')}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyView
            selectedDate={selectedDate}
            itemsByDate={itemsByDate}
            onOpenAddModalForDate={(dateIso) => openAddModal(dateIso, 'direct')}
            onToggleComplete={handleToggleItemDone}
            onRemoveItem={handleRemoveItem}
            onMoveItem={handleMoveItem}
          />
        )}

        {activeTab === 'share' && (
          <ShareView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            itemsByDate={itemsByDate}
            teamMembers={teamMembers}
            onToggleMemberVisibility={handleToggleMemberVisibility}
            onAddTeamEventToMyCalendar={handleAddTeamEventToMyCalendar}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetAll={handleResetAll}
            onClearAssigned={handleClearAssigned}
          />
        )}
      </main>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="하단 메뉴"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {renderNavIcon(item.icon, active, 'w-[22px] h-[22px]')}
                <span className="text-[11px] leading-4 font-semibold">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add Task Modal (Direct Input vs Fun Roulette) */}
      <AddTaskModal
        isOpen={isAddModalOpen}
        selectedDateLabel={formatFullKoreanDate(selectedDate)}
        initialMode={addModalInitialMode}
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
