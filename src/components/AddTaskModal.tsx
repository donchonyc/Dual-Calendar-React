import React, { useEffect, useState } from 'react';
import type { AddModalMode, TaskKind } from '../types/planner';
import { RouletteWheel } from './RouletteWheel';

interface AddTaskModalProps {
  isOpen: boolean;
  selectedDateLabel: string;
  initialMode?: AddModalMode;
  initialTime?: string;
  roulettePool: string[];
  isSpinning: boolean;
  rotation: number;
  spinDurationMs: number;
  winner: string | null;
  onClose: () => void;
  onAddDirect: (title: string, time: string, kind: TaskKind, meta?: string) => void;
  onAddPoolTask: (title: string) => void;
  onRemovePoolTask: (index: number) => void;
  onSpin: () => void;
  onAssignWinner: (time: string) => void;
}

export function AddTaskModal({
  isOpen,
  selectedDateLabel,
  initialMode = 'direct',
  initialTime,
  roulettePool,
  isSpinning,
  rotation,
  spinDurationMs,
  winner,
  onClose,
  onAddDirect,
  onAddPoolTask,
  onRemovePoolTask,
  onSpin,
  onAssignWinner,
}: AddTaskModalProps) {
  const [mode, setMode] = useState<AddModalMode>(initialMode);
  const [directTitle, setDirectTitle] = useState('');
  const [directTime, setDirectTime] = useState('16:00');
  const [directKind, setDirectKind] = useState<TaskKind>('schedule');
  const [directMeta, setDirectMeta] = useState('');
  const [directError, setDirectError] = useState<string | null>(null);

  const [poolInput, setPoolInput] = useState('');
  const [rouletteTime, setRouletteTime] = useState('16:00');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setDirectError(null);
      if (initialTime) {
        setDirectTime(initialTime);
        setRouletteTime(initialTime);
      }
    }
  }, [isOpen, initialMode, initialTime]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = directTitle.trim();
    if (!trimmed) {
      setDirectError('생각해 둔 할 일을 입력해 주세요.');
      return;
    }
    onAddDirect(
      trimmed,
      directTime.trim() || '16:00',
      directKind,
      directMeta.trim() || undefined
    );
    setDirectTitle('');
    setDirectMeta('');
    setDirectError(null);
    onClose();
  };

  const handleAddPool = () => {
    const trimmed = poolInput.trim();
    if (!trimmed || roulettePool.includes(trimmed)) return;
    onAddPoolTask(trimmed);
    setPoolInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-spotlight/55 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-lg flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[13px] leading-[18px] text-light-primary dark:text-dark-primary font-semibold tabular-nums">
              {selectedDateLabel}
            </p>
            <h2
              id="add-modal-title"
              className="text-[20px] leading-7 font-bold tracking-[-0.2px] text-light-on-surface dark:text-dark-on-surface"
            >
              할 일 추가 방식 선택
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Choice Tabs: 직접 입력 vs 할 일 룰렛 */}
        <div
          role="tablist"
          aria-label="추가 방식"
          className="grid grid-cols-2 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container"
        >
          <button
            role="tab"
            aria-selected={mode === 'direct'}
            type="button"
            onClick={() => setMode('direct')}
            className={`py-2 rounded-md text-[12px] leading-4 font-semibold transition-colors cursor-pointer ${
              mode === 'direct'
                ? 'bg-light-surface dark:bg-dark-surface text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            직접 입력
          </button>
          <button
            role="tab"
            aria-selected={mode === 'roulette'}
            type="button"
            onClick={() => setMode('roulette')}
            className={`py-2 rounded-md text-[12px] leading-4 font-semibold transition-colors cursor-pointer ${
              mode === 'roulette'
                ? 'bg-light-surface dark:bg-dark-surface text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            할 일 룰렛
          </button>
        </div>

        {/* Direct Input Form */}
        {mode === 'direct' && (
          <form onSubmit={handleDirectSubmit} className="flex flex-col gap-3">
            <input
              type="text"
              value={directTitle}
              onChange={(e) => {
                setDirectTitle(e.target.value);
                if (directError) setDirectError(null);
              }}
              placeholder="생각해 둔 할 일을 입력하세요"
              aria-label="할 일 이름"
              autoFocus
              className="w-full min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={directTime}
                onChange={(e) => setDirectTime(e.target.value)}
                aria-label="시간"
                placeholder="16:00"
                className="min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
              <select
                value={directKind}
                onChange={(e) => setDirectKind(e.target.value as TaskKind)}
                aria-label="분류"
                className="min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              >
                <option value="schedule">일정</option>
                <option value="timetable">시간표</option>
              </select>
            </div>

            {directKind === 'timetable' && (
              <input
                type="text"
                value={directMeta}
                onChange={(e) => setDirectMeta(e.target.value)}
                placeholder="장소 또는 메모 (예: 공학관 304호)"
                aria-label="장소 또는 메모"
                className="w-full min-h-[42px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            )}

            {directError && (
              <p className="text-[12px] font-medium text-light-error dark:text-dark-error">
                {directError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              이 날에 추가하기
            </button>
          </form>
        )}

        {/* Roulette Panel using RouletteWheel.tsx */}
        {mode === 'roulette' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={poolInput}
                onChange={(e) => setPoolInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPool();
                  }
                }}
                placeholder="후보 할 일 추가"
                aria-label="룰렛 후보 입력"
                className="flex-1 min-w-0 min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-1.5 text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
              <button
                type="button"
                onClick={handleAddPool}
                className="min-h-[40px] px-3 py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold shrink-0 cursor-pointer"
              >
                추가
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {roulettePool.map((item, idx) => (
                <button
                  key={`${item}-${idx}`}
                  type="button"
                  onClick={() => onRemovePoolTask(idx)}
                  disabled={roulettePool.length <= 2 || isSpinning}
                  title={
                    roulettePool.length <= 2
                      ? '최소 2개의 후보가 필요해요'
                      : '클릭해서 후보에서 제거'
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold cursor-pointer disabled:opacity-70"
                >
                  <span>{item}</span>
                  {roulettePool.length > 2 && <span aria-hidden="true">×</span>}
                </button>
              ))}
            </div>

            <RouletteWheel
              tasks={roulettePool}
              rotation={rotation}
              isSpinning={isSpinning}
              spinDurationMs={spinDurationMs}
              onSpin={onSpin}
            />

            <div className="rounded-lg bg-spotlight dark:bg-dark-surface-container-low text-on-spotlight p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] leading-4 font-semibold text-on-spotlight-muted">
                  룰렛 결과
                </p>
                <p className="text-[16px] leading-6 font-bold text-on-spotlight truncate">
                  {isSpinning
                    ? '돌리는 중...'
                    : winner || '돌려서 정해보세요'}
                </p>
              </div>
              <button
                type="button"
                onClick={onSpin}
                disabled={isSpinning || roulettePool.length === 0}
                className="min-h-[38px] px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary text-[12px] font-bold shrink-0 cursor-pointer disabled:opacity-60"
              >
                {isSpinning ? '회전 중' : '돌리기'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={rouletteTime}
                onChange={(e) => setRouletteTime(e.target.value)}
                aria-label="배정 시간"
                placeholder="16:00"
                className="w-24 min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[14px] font-medium text-center text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  onAssignWinner(rouletteTime.trim() || '16:00');
                  onClose();
                }}
                disabled={isSpinning || roulettePool.length === 0}
                className="flex-1 min-h-[44px] py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-bold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                당첨된 할 일 배정하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
