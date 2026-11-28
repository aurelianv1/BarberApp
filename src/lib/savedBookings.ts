export interface SavedBooking {
  token: string;
  startsAt: string;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEY = 'barberapp.bookings.v1';
const MAX_SAVED = 5;
const GRACE_MS = 2 * 60 * 60 * 1000;

function browserStore(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function read(store: KeyValueStore | null): SavedBooking[] {
  if (!store) return [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedBooking =>
        typeof item?.token === 'string' &&
        typeof item?.startsAt === 'string' &&
        !Number.isNaN(Date.parse(item.startsAt)),
    );
  } catch {
    return [];
  }
}

function write(store: KeyValueStore | null, bookings: SavedBooking[]): void {
  try {
    store?.setItem(KEY, JSON.stringify(bookings));
  } catch {
  }
}

export function listSavedBookings(now = new Date(), store = browserStore()): SavedBooking[] {
  const all = read(store);
  const upcoming = all
    .filter((booking) => Date.parse(booking.startsAt) + GRACE_MS > now.getTime())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  if (upcoming.length !== all.length) write(store, upcoming);
  return upcoming;
}

export function saveBooking(booking: SavedBooking, now = new Date(), store = browserStore()): void {
  const others = listSavedBookings(now, store).filter((item) => item.token !== booking.token);
  const next = [...others, booking]
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, MAX_SAVED);
  write(store, next);
}

export function forgetBooking(token: string, store = browserStore()): void {
  write(
    store,
    read(store).filter((booking) => booking.token !== token),
  );
}
