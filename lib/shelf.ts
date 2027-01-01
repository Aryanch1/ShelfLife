import type { ItemInput, ShelfItem, UrgencyBand } from './types';
/**
 * ShelfLife expiry engine. Pure functions, no platform imports, so the
 * same rules run in the app, in Node tests, and mirrored in the Java
 * backend ExpiryEngine. Dates are ISO yyyy-mm-dd strings compared as
 * whole calendar days in local time.
 */
export function isoDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
export function todayIso(now: Date = new Date()): string {
  return isoDate(now);
}
export function addDaysIso(iso: string, days: number): string {
  const d = parseIso(iso);
  if (!d) return iso;
  d.setDate(d.getDate() + days);
  return isoDate(d);
}
export function parseIso(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso ?? '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d;
}
export function isValidIso(iso: string): boolean {
  return parseIso(iso) !== null;
}
/** Whole days from today until expiry. Negative means already expired. */
export function daysUntil(expiryDate: string, today: string = todayIso()): number {
  const expiry = parseIso(expiryDate);
  const base = parseIso(today);
  if (!expiry || !base) return Number.NaN;
  const msPerDay = 24 * 60 * 60 * 1000;
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utc(expiry) - utc(base)) / msPerDay);
}
/** The five urgency bands shown across the app. */
export function urgencyBand(days: number): UrgencyBand {
  if (Number.isNaN(days) || days < 0) return 'expired';
  if (days === 0) return 'today';
  if (days <= 7) return 'week';
  if (days <= 30) return 'month';
  return 'fine';
}
export const BAND_ORDER: UrgencyBand[] = ['expired', 'today', 'week', 'month', 'fine'];
export const BAND_LABELS: Record<UrgencyBand, string> = {
  expired: 'Expired',
  today: 'Use today',
  week: 'This week',
  month: 'This month',
  fine: 'Fine for now',
};
export function bandOf(item: ShelfItem, today: string = todayIso()): UrgencyBand {
  return urgencyBand(daysUntil(item.expiryDate, today));
}
export function daysLabel(days: number): string {
  if (Number.isNaN(days)) return 'Check the date';
  if (days < -1) return `Expired ${Math.abs(days)} days ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `${days} days left`;
}
/** Active items sorted so the most urgent is first. */
export function sortUseFirst(items: ShelfItem[], today: string = todayIso()): ShelfItem[] {
  return items
    .filter((i) => i.status === 'active')
    .slice()
    .sort((a, b) => {
      const da = daysUntil(a.expiryDate, today);
      const db = daysUntil(b.expiryDate, today);
      const va = Number.isNaN(da) ? -9999 : da;
      const vb = Number.isNaN(db) ? -9999 : db;
      if (va !== vb) return va - vb;
      return a.addedAt - b.addedAt;
    });
}
export function bandCounts(items: ShelfItem[], today: string = todayIso()): Record<UrgencyBand, number> {
  const counts: Record<UrgencyBand, number> = { expired: 0, today: 0, week: 0, month: 0, fine: 0 };
  for (const item of items) {
    if (item.status !== 'active') continue;
    counts[bandOf(item, today)] += 1;
  }
  return counts;
}
/** Days until the nearest active expiry, or null when the shelf is empty. */
export function nearestExpiryDays(items: ShelfItem[], today: string = todayIso()): number | null {
  const sorted = sortUseFirst(items, today);
  if (!sorted.length) return null;
  const d = daysUntil(sorted[0].expiryDate, today);
  return Number.isNaN(d) ? null : d;
}
/**
 * Donate window: unopened shelf stable pantry food with enough days
 * left for a food bank to use it (3 to 30 days), not yet expired.
 */
export function isDonateCandidate(item: ShelfItem, today: string = todayIso()): boolean {
  if (item.status !== 'active') return false;
  if (item.category !== 'pantry') return false;
  if (item.openedDate) return false;
  const days = daysUntil(item.expiryDate, today);
  return !Number.isNaN(days) && days >= 3 && days <= 30;
}
export function donateCandidates(items: ShelfItem[], today: string = todayIso()): ShelfItem[] {
  return sortUseFirst(items, today).filter((i) => isDonateCandidate(i, today));
}
export interface WasteStats {
  usedBeforeExpiry: number;
  donated: number;
  thrown: number;
  /** Items kept out of the bin: used in time plus donated. */
  wasteSaved: number;
}
export function wasteStats(items: ShelfItem[]): WasteStats {
  let usedBeforeExpiry = 0;
  let donated = 0;
  let thrown = 0;
  for (const item of items) {
    if (item.status === 'used' && item.savedFromWaste) usedBeforeExpiry += item.quantity;
    if (item.status === 'donated') donated += item.quantity;
    if (item.status === 'thrown') thrown += item.quantity;
  }
  return { usedBeforeExpiry, donated, thrown, wasteSaved: usedBeforeExpiry + donated };
}
/** True when an item resolved today still counts as saved from waste. */
export function resolvedInTime(expiryDate: string, today: string = todayIso()): boolean {
  const days = daysUntil(expiryDate, today);
  return !Number.isNaN(days) && days >= 0;
}
export function validateItemInput(input: ItemInput, today: string = todayIso()): string | null {
  const name = input.name.trim();
  if (name.length < 2) return 'Give the item a name of at least 2 characters.';
  if (name.length > 80) return 'Keep the name under 80 characters.';
  if (!isValidIso(input.expiryDate)) return 'Enter the expiry date as YYYY-MM-DD, exactly as printed.';
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 999) {
    return 'Quantity must be a whole number from 1 to 999.';
  }
  if (input.openedDate) {
    if (!isValidIso(input.openedDate)) return 'Opened date must be YYYY-MM-DD, or leave it empty.';
    if (daysUntil(input.openedDate, today) > 0) return 'Opened date cannot be in the future.';
    if (daysUntil(input.expiryDate, input.openedDate) < 0) {
      return 'Opened date is after the expiry date. Check both dates on the package.';
    }
  }
  return null;
}
export function storageTip(item: ShelfItem): string {
  if (item.category === 'medicine') {
    return 'Keep medicine in its original packaging, away from bathroom steam, and follow the leaflet.';
  }
  if (item.category === 'cosmetics') {
    return 'Keep cosmetics out of direct sun and heat, and note the open jar symbol on the label.';
  }
  if (item.location === 'fridge') {
    return 'Keep fridge food at the front where you see it, oldest in front, newest behind.';
  }
  if (item.location === 'freezer') {
    return 'Label freezer items with the date they went in, and keep a simple list on the door.';
  }
  if (item.openedDate) {
    return 'Once opened, seal it tight, write the opened date on it, and move it to the front row.';
  }
  return 'Store cool, dry and dark, and rotate the shelf so the oldest pack is always in front.';
}
export function firstUseLine(item: ShelfItem, today: string = todayIso()): string {
  const days = daysUntil(item.expiryDate, today);
  const band = urgencyBand(days);
  if (band === 'expired') return `${item.name} is past its date. When in doubt, throw it out.`;
  if (band === 'today') return `Use ${item.name} today, before anything else on the shelf.`;
  if (band === 'week') return `Plan ${item.name} into a meal or routine this week (${daysLabel(days).toLowerCase()}).`;
  if (band === 'month') return `${item.name} has time, but keep it visible (${daysLabel(days).toLowerCase()}).`;
  return `${item.name} is fine for now (${daysLabel(days).toLowerCase()}).`;
}
