import { StateStorage } from "zustand/middleware";

const memoryStore: Record<string, string> = {};

const isServer = typeof window === "undefined";

export const safeLocalStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (isServer) return memoryStore[name] ?? null;
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (isServer) {
      memoryStore[name] = value;
      return;
    }
    try {
      localStorage.setItem(name, value);
    } catch {
      // quota exceeded or private browsing — silently degrade
    }
  },
  removeItem: (name: string): void => {
    if (isServer) {
      delete memoryStore[name];
      return;
    }
    try {
      localStorage.removeItem(name);
    } catch {
      // silently degrade
    }
  },
};
