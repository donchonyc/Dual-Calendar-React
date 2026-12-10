import type { CalendarItem, DDayEvent } from '../types/planner';
import { DayPanel } from './DayPanel';
import { MiniMonth } from './MiniMonth';

interface CalendarSidebarProps {
  selectedDate: string;
  itemsByDate: Record<string, CalendarItem[]>;
  ddays: DDayEvent[];
  tasksOpen: boolean;
  onToggleTasks: () => void;
  onSelectDate: (iso: string) => void;
  onOpenAddModal: () => void;
  onToggleItemDone: (dateIso: string, itemId: string) => void;
  onRemoveItem: (dateIso: string, itemId: string) => void;
  onToggleDDayChecklist: (ddayId: string, checkId: string) => void;
  onAddDDay: (
    title: string,
    dateIso: string,
    priorityLabel: DDayEvent['priorityLabel']
  ) => void;
}

/**
 * Left dashboard column: mini month calendar on top, and the task list
 * tucked behind an icon button so it can be collapsed out of the way.
 */
export function CalendarSidebar({
  selectedDate,
  itemsByDate,
  ddays,
  tasksOpen,
  onToggleTasks,
  onSelectDate,
  onOpenAddModal,
  onToggleItemDone,
  onRemoveItem,
  onToggleDDayChecklist,
  onAddDDay,
}: CalendarSidebarProps) {
  const dayItemCount = (itemsByDate[selectedDate] || []).length;

  return (
    <div className="flex flex-col">
      <MiniMonth
        selectedDate={selectedDate}
        itemsByDate={itemsByDate}
        ddays={ddays}
        onSelectDate={onSelectDate}
      />

      <div className="border-t border-light-outline-variant dark:border-dark-outline-variant">
        <button
          type="button"
          onClick={onToggleTasks}
          aria-expanded={tasksOpen}
          aria-controls="day-panel"
          title={tasksOpen ? '할 일 접기' : '할 일 펼치기'}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
            tasksOpen
              ? 'bg-light-surface-container/70 dark:bg-dark-surface-container/70'
              : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-light-on-surface dark:text-dark-on-surface">
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              checklist
            </span>
            <span className="text-[12px] font-bold">할 일</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            {dayItemCount > 0 && (
              <span className="rounded-full bg-light-primary px-1.5 py-[1px] text-[10px] font-bold text-light-on-primary tabular-nums dark:bg-dark-primary dark:text-dark-on-primary">
                {dayItemCount}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`material-symbols-outlined text-[17px] text-light-on-surface-variant transition-transform duration-200 dark:text-dark-on-surface-variant ${
                tasksOpen ? 'rotate-180' : ''
              }`}
            >
              expand_more
            </span>
          </span>
        </button>

        {tasksOpen && (
          <div id="day-panel">
            <DayPanel
              selectedDate={selectedDate}
              items={itemsByDate[selectedDate] || []}
              ddays={ddays}
              onOpenAddModal={onOpenAddModal}
              onToggleItemDone={(itemId) =>
                onToggleItemDone(selectedDate, itemId)
              }
              onRemoveItem={(itemId) => onRemoveItem(selectedDate, itemId)}
              onToggleDDayChecklist={onToggleDDayChecklist}
              onAddDDay={onAddDDay}
            />
          </div>
        )}
      </div>
    </div>
  );
}
