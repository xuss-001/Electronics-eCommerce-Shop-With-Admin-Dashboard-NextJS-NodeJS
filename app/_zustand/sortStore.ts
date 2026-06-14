import { create } from "zustand";

const MAX_SORT_ENTRIES = 20;

export type State = {
  sortBy: Record<string, string>;
  sortOrder: string[];
};

export type Actions = {
  getSortBy: (pageKey: string) => string;
  changeSortBy: (pageKey: string, mode: string) => void;
  resetSortBy: (pageKey: string) => void;
  resetAllSortBy: () => void;
};

const touchAndEvict = (
  sortBy: Record<string, string>,
  sortOrder: string[],
  pageKey: string
): { sortBy: Record<string, string>; sortOrder: string[] } => {
  const newOrder = sortOrder.filter((k) => k !== pageKey);
  newOrder.push(pageKey);

  let evictedSortBy = { ...sortBy };
  let evictedOrder = [...newOrder];

  while (evictedOrder.length > MAX_SORT_ENTRIES) {
    const oldestKey = evictedOrder.shift();
    if (oldestKey && oldestKey in evictedSortBy) {
      delete evictedSortBy[oldestKey];
    }
  }

  return { sortBy: evictedSortBy, sortOrder: evictedOrder };
};

export const useSortStore = create<State & Actions>((set, get) => ({
  sortBy: {},
  sortOrder: [],

  getSortBy: (pageKey: string) => {
    return get().sortBy[pageKey] ?? "defaultSort";
  },

  changeSortBy: (pageKey: string, mode: string) => {
    set((state) => {
      const newSortBy = { ...state.sortBy, [pageKey]: mode };
      return touchAndEvict(newSortBy, state.sortOrder, pageKey);
    });
  },

  resetSortBy: (pageKey: string) => {
    set((state) => {
      const newSortBy = { ...state.sortBy };
      delete newSortBy[pageKey];
      const newOrder = state.sortOrder.filter((k) => k !== pageKey);
      return { sortBy: newSortBy, sortOrder: newOrder };
    });
  },

  resetAllSortBy: () => {
    set({ sortBy: {}, sortOrder: [] });
  },
}));
