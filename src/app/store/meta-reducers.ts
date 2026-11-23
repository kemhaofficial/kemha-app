// ==========================================
// KEMHA B2B Ecommerce - Meta Reducers
// Cross-cutting store concerns: logging & persistence
// ==========================================

import { Action, MetaReducer } from '@ngrx/store';
import { INIT } from '@ngrx/store';

const STORAGE_KEY = 'kemha_store';

/**
 * Slices persisted to localStorage.
 * Auth is excluded — the token is persisted by AuthEffects.
 * Products are excluded — they are server data, not client state.
 */
const PERSISTED_KEYS = ['cart', 'ui'] as const;

type PersistedState = Partial<Record<(typeof PERSISTED_KEYS)[number], unknown>>;

function readPersistedState(): PersistedState {
  if (typeof localStorage === 'undefined') {
    return {};
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedState) : {};
  } catch {
    return {};
  }
}

function writePersistedState(state: Record<string, unknown>): void {
  if (typeof localStorage === 'undefined' || !state) {
    return;
  }

  try {
    const slice = Object.fromEntries(
      PERSISTED_KEYS.map((key) => [key, state[key]])
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
  } catch {
    // Storage full or unavailable — fail silently
  }
}

/**
 * Logs every action and the resulting state.
 * Only register in development (see index.ts).
 */
export const loggerMetaReducer: MetaReducer = (reducer) => {
  return (state, action) => {
    console.log('[NgRx Action]', action.type, action);
    const nextState = reducer(state, action);
    console.log('[NgRx State]', nextState);
    return nextState;
  };
};

/**
 * Persists whitelisted slices to localStorage after every action
 * and rehydrates them when the store initializes.
 */
export const storageSyncMetaReducer: MetaReducer = (reducer) => {
  return (state, action: Action) => {
    // Rehydrate persisted slices on store init
    if (action.type === INIT && state) {
      state = { ...state, ...readPersistedState() } as typeof state;
    }

    const nextState = reducer(state, action);
    writePersistedState(nextState as Record<string, unknown>);
    return nextState;
  };
};

export const metaReducers: MetaReducer[] = [
  storageSyncMetaReducer,
];
