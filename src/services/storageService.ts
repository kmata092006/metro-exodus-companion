import { createJSONStorage, type StateStorage } from 'zustand/middleware';

export const STORAGE_KEY = 'aurora-field-dossier:progress:v1';

/**
 * Local-first persistence adapter backed by localStorage.
 * Works identically in browser preview (`npm run dev`) and Tauri WebView2 (`npm run tauri dev`).
 */
export const appStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return null;
      }
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota/storage errors so UI remains responsive
    }
  },
  removeItem: (name: string): void => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage removal errors
    }
  },
};

export const progressJsonStorage = createJSONStorage(() => appStateStorage);
