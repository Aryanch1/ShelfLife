/** ShelfLife core types. */
export type Category = 'pantry' | 'fridge' | 'medicine' | 'cosmetics' | 'household';
export type LocationId = 'pantry' | 'fridge' | 'freezer' | 'medicine-cabinet' | 'bathroom' | 'cupboard';
export const CATEGORIES: { id: Category; label: string; icon: string; hint: string }[] = [
  { id: 'pantry', label: 'Pantry food', icon: 'nutrition-outline', hint: 'Cans, jars, grains, snacks' },
  { id: 'fridge', label: 'Fridge food', icon: 'snow-outline', hint: 'Dairy, leftovers, fresh food' },
  { id: 'medicine', label: 'Medicine', icon: 'medkit-outline', hint: 'Tablets, syrups, first aid' },
  { id: 'cosmetics', label: 'Cosmetics', icon: 'sparkles-outline', hint: 'Creams, sunscreen, makeup' },
  { id: 'household', label: 'Household', icon: 'home-outline', hint: 'Cleaners, batteries, supplies' },
];
export const LOCATIONS: { id: LocationId; label: string }[] = [
  { id: 'pantry', label: 'Pantry' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'freezer', label: 'Freezer' },
  { id: 'medicine-cabinet', label: 'Medicine cabinet' },
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'cupboard', label: 'Cupboard' },
];
export type UrgencyBand = 'expired' | 'today' | 'week' | 'month' | 'fine';
export type ItemStatus = 'active' | 'used' | 'donated' | 'thrown';
export interface ShelfItem {
  id: string;
  name: string;
  category: Category;
  location: LocationId;
  /** ISO date yyyy-mm-dd printed on the package. */
  expiryDate: string;
  quantity: number;
  /** ISO date the item was opened, or null when still sealed. */
  openedDate: string | null;
  addedAt: number;
  status: ItemStatus;
  resolvedAt: number | null;
  /** True when resolved on or before the expiry date. */
  savedFromWaste: boolean;
  demo?: boolean;
}
export interface ItemInput {
  name: string;
  category: Category;
  location: LocationId;
  expiryDate: string;
  quantity: number;
  openedDate: string | null;
}
export type CoachKind = 'use-first' | 'storage' | 'donate';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export interface HistoryEntry {
  id: string; at: number; title: string;
  kind: 'add' | 'used' | 'donated' | 'thrown' | 'coach';
  detail: string | null;
}
export const DISCLAIMER =
  'ShelfLife gives general guidance only. Always follow the dates and storage instructions printed on the package. When in doubt, throw it out. This is not medical advice and not food safety advice.';
