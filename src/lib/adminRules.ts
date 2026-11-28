import { addDays } from './datetime';
import { zonedTimeToUtcMs } from './shared';

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export function nextStatuses(status: BookingStatus): BookingStatus[] {
  switch (status) {
    case 'confirmed':
      return ['completed', 'no_show', 'cancelled'];
    case 'completed':
      return ['no_show', 'confirmed'];
    case 'no_show':
      return ['completed', 'confirmed'];
    case 'cancelled':
      return ['confirmed'];
  }
}

export function dayRange(
  first: string,
  last: string,
  timezone: string,
): { from: string; to: string } {
  return {
    from: new Date(zonedTimeToUtcMs(first, '00:00', timezone)).toISOString(),
    to: new Date(zonedTimeToUtcMs(addDays(last, 1), '00:00', timezone)).toISOString(),
  };
}

export function weekOf(date: string): string[] {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const monday = addDays(date, -((weekday + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function normalizeTime(input: string): string | null {
  const compact = input.trim().replace(/[.,;h ]/g, ':');
  const match = /^(\d{1,2}):?(\d{2})$/.exec(compact);
  if (!match) return null;
  const value = `${match[1]!.padStart(2, '0')}:${match[2]}`;
  return TIME.test(value) ? value : null;
}

export interface Interval {
  start: string;
  end: string;
}

export type IntervalError = 'invalid' | 'end_before_start' | 'overlap';

export function checkInterval(candidate: Interval, existing: Interval[]): IntervalError | null {
  if (!TIME.test(candidate.start) || !TIME.test(candidate.end)) return 'invalid';
  if (candidate.end <= candidate.start) return 'end_before_start';
  const overlaps = existing.some(
    (interval) =>
      candidate.start < interval.end.slice(0, 5) && interval.start.slice(0, 5) < candidate.end,
  );
  return overlaps ? 'overlap' : null;
}

export function parsePrice(input: string): number | null {
  const normalized = input.trim().replace(',', '.');
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(normalized)) return null;
  return Number(normalized);
}

export function parseIntInRange(input: string, min: number, max: number): number | null {
  if (!/^\d{1,6}$/.test(input.trim())) return null;
  const value = Number(input.trim());
  return value >= min && value <= max ? value : null;
}

export function newCancelToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
