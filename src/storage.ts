import type { BadgeState, BankState, Lang } from './types';
import { createInitialBankState } from './minibank';

const KEYS = {
  lang: 'zufar.lang',
  saved: 'zufar.savedProjects',
  badge: 'zufar.badge',
  bank: 'zufar.bankState',
  motion: 'zufar.motion',
} as const;

export function makeDefaultBadgeGrid(): string {
  // Clean geometric smiling pixel dev robot emblem (16x16)
  const rows = [
    '1111111111111111',
    '1111111001111111',
    '1111111001111111',
    '1110000000000111',
    '1103333333333011',
    '1103113333113011',
    '1103103333013011',
    '1103333333333011',
    '1103338888333011',
    '1103388338833011',
    '1110000000000111',
    '1111104444011111',
    '1111044444401111',
    '1110440440440111',
    '1110001111000111',
    '1111111111111111',
  ];
  return rows.join('');
}

export function loadLang(): Lang {
  try {
    const val = localStorage.getItem(KEYS.lang);
    if (val === 'en' || val === 'uz' || val === 'ru') return val;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(KEYS.lang, lang);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedProjects(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.saved);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function saveSavedProjects(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.saved, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadBadgeState(): BadgeState {
  try {
    const raw = localStorage.getItem(KEYS.badge);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.grid === 'string' && parsed.grid.length === 256) {
        return {
          name: typeof parsed.name === 'string' ? parsed.name.slice(0, 18) : 'Zufarjon',
          role: typeof parsed.role === 'string' ? parsed.role.slice(0, 24) : 'Java Backend Dev',
          grid: parsed.grid,
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return {
    name: 'Zufarjon',
    role: 'Java Backend Dev',
    grid: makeDefaultBadgeGrid(),
  };
}

export function saveBadgeState(state: BadgeState): void {
  try {
    localStorage.setItem(KEYS.badge, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadBankState(): BankState {
  try {
    const raw = localStorage.getItem(KEYS.bank);
    if (raw) {
      const parsed = JSON.parse(raw) as BankState;
      if (parsed && parsed.accounts && typeof parsed.nextTxId === 'number') {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return createInitialBankState();
}

export function saveBankState(state: BankState): void {
  try {
    localStorage.setItem(KEYS.bank, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadMotionPref(): boolean {
  try {
    const val = localStorage.getItem(KEYS.motion);
    if (val === '0') return false;
    if (val === '1') return true;
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export function saveMotionPref(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.motion, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}
