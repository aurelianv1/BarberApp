import { localDateOf } from './shared';

const LOCALE = 'ro-RO';

export function addDays(date: string, days: number): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function upcomingDays(timezone: string, count: number, now = new Date()): string[] {
  const today = localDateOf(now, timezone);
  return Array.from({ length: count }, (_, index) => addDays(today, index));
}

const atNoonUtc = (date: string) => new Date(`${date}T12:00:00Z`);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function dayChipParts(date: string): { weekday: string; day: string; month: string } {
  const value = atNoonUtc(date);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options }).format(value);
  return {
    weekday: capitalize(part({ weekday: 'short' })),
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
  };
}

export function formatDay(date: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(atNoonUtc(date));
}

export function formatTime(instant: string, timezone: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(instant));
}

export function formatLongDate(instant: string, timezone: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(instant));
}

export function formatPrice(priceRon: number): string {
  const amount = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: Number.isInteger(priceRon) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(priceRon);
  return `${amount} lei`;
}

export function groupSlots(
  slots: string[],
  timezone: string,
): { morning: string[]; afternoon: string[] } {
  const morning: string[] = [];
  const afternoon: string[] = [];
  for (const slot of slots) {
    (formatTime(slot, timezone) < '12:00' ? morning : afternoon).push(slot);
  }
  return { morning, afternoon };
}

export function formatPhone(phone: string): string {
  const match = /^\+40(7\d{2})(\d{3})(\d{3})$/.exec(phone);
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : phone;
}
