import { parseIsoDate, toIsoDate } from '../types/planner';

/** Vertical pixels allocated to one hour in the week grid. */
export const HOUR_HEIGHT = 64;

export const DAY_MINUTES = 24 * 60;

/**
 * Parses loose time strings ("9:00", "09:00", "930", "9") into minutes since
 * midnight. Invalid values fall back to 09:00 so an event never disappears.
 */
export function parseTimeToMinutes(time?: string): number {
  if (!time) return 9 * 60;
  const match = /^\s*(\d{1,2})\s*[:.]?\s*(\d{2})?\s*$/.exec(time);
  if (!match) return 9 * 60;
  const hours = Number(match[1]);
  const minutes = match[2] ? Number(match[2]) : 0;
  if (Number.isNaN(hours) || hours > 23 || minutes > 59) return 9 * 60;
  return hours * 60 + minutes;
}

export function minutesToTime(total: number): string {
  const clamped = Math.max(0, Math.min(DAY_MINUTES - 1, Math.round(total)));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Korean hour label used in the gutter: 오전 9시 / 오후 1시. */
export function formatHourLabel(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  if (normalized === 0) return '오전 12시';
  if (normalized < 12) return `오전 ${normalized}시`;
  if (normalized === 12) return '오후 12시';
  return `오후 ${normalized - 12}시`;
}

export function getTodayIso(): string {
  return toIsoDate(new Date());
}

export function shiftIsoDate(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  return toIsoDate(
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
  );
}

export function formatWeekRangeLabel(startIso: string, endIso: string): string {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  return `${start.getMonth() + 1}.${String(start.getDate()).padStart(2, '0')} – ${
    end.getMonth() + 1
  }.${String(end.getDate()).padStart(2, '0')}`;
}
