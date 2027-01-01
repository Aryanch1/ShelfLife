import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { addDaysIso, resolvedInTime, todayIso } from './shelf';
import type { HistoryEntry, ItemInput, ShelfItem } from './types';

const HISTORY_KEY = 'shelflife:history:v1';
const ITEMS_KEY = 'shelflife:items:v1';
const HISTORY_LIMIT = 60;
const ITEMS_LIMIT = 300;

/** Three seeded DEMO items, clearly labelled and removable. */
export function demoItems(): ShelfItem[] {
  const now = Date.now();
  const today = todayIso();
  const base = { addedAt: now, status: 'active' as const, resolvedAt: null, savedFromWaste: false, demo: true };
  return [
    { ...base, id: 'demo-1', name: 'DEMO Greek yogurt', category: 'fridge', location: 'fridge', expiryDate: addDaysIso(today, 1), quantity: 2, openedDate: addDaysIso(today, -2) },
    { ...base, id: 'demo-2', name: 'DEMO Canned beans', category: 'pantry', location: 'pantry', expiryDate: addDaysIso(today, 12), quantity: 4, openedDate: null },
    { ...base, id: 'demo-3', name: 'DEMO Vitamin D tablets', category: 'medicine', location: 'medicine-cabinet', expiryDate: addDaysIso(today, 45), quantity: 1, openedDate: addDaysIso(today, -20) },
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export type ResolveOutcome = 'used' | 'donated' | 'thrown';
export interface AppState {
  history: HistoryEntry[]; items: ShelfItem[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addItem: (input: ItemInput) => ShelfItem;
  resolveItem: (id: string, outcome: ResolveOutcome) => void;
  deleteItem: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Items persist on device (and under users/{uid} once Firebase is
  // configured). Form and coach selections are per visit. Guest mode
  // is per visit only and is never persisted.
  const [items, setItems] = useState<ShelfItem[]>(() => demoItems());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, iRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(ITEMS_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<ShelfItem[]>(iRaw);
    if (saved) setItems(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items)).catch(() => undefined); }, [items]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addItem = useCallback((input: ItemInput): ShelfItem => {
    const item: ShelfItem = {
      id: uid('i'), name: input.name.trim(), category: input.category, location: input.location,
      expiryDate: input.expiryDate, quantity: input.quantity, openedDate: input.openedDate,
      addedAt: Date.now(), status: 'active', resolvedAt: null, savedFromWaste: false,
    };
    setItems((prev) => [item, ...prev].slice(0, ITEMS_LIMIT));
    return item;
  }, []);
  const resolveItem = useCallback((id: string, outcome: ResolveOutcome) => {
    setItems((prev) => prev.map((i) => (i.id === id
      ? { ...i, status: outcome, resolvedAt: Date.now(), savedFromWaste: outcome !== 'thrown' && resolvedInTime(i.expiryDate) }
      : i)));
  }, []);
  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);
  const clearDemo = useCallback(() => { setItems((prev) => prev.filter((i) => !i.demo)); }, []);
  const loadDemo = useCallback(() => { setItems((prev) => [...demoItems(), ...prev.filter((i) => !i.demo)]); }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = items.some((i) => i.demo);
  const value: AppState = useMemo(() => ({ history, items, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addItem, resolveItem, deleteItem, clearDemo, loadDemo, recordHistory, clearHistory }), [history, items, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addItem, resolveItem, deleteItem, clearDemo, loadDemo, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
