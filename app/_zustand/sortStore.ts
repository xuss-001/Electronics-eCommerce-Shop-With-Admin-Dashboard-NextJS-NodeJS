import { create } from "zustand";
import { createLruHelpers } from "./lruHelpers";

const MAX_SORT_ENTRIES = 20;
const lru = createLruHelpers<string>(MAX_SORT_ENTRIES);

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

export const useSortStore = create<State & Actions>((set, get) => ({
  sortBy: {},
  sortOrder: [],

  getSortBy: (pageKey: string) => {
    return lru.getValue(
      { data: get().sortBy, order: get().sortOrder },
      pageKey,
      "defaultSort"
    );
  },

  changeSortBy: (pageKey: string, mode: string) => {
    set((state) => {
      const { data, order } = lru.setValue(
        { data: state.sortBy, order: state.sortOrder },
        pageKey,
        mode
      );
      return { sortBy: data, sortOrder: order };
    });
  },

  resetSortBy: (pageKey: string) => {
    set((state) => {
      const { data, order } = lru.resetKey(
        { data: state.sortBy, order: state.sortOrder },
        pageKey
      );
      return { sortBy: data, sortOrder: order };
    });
  },

  resetAllSortBy: () => {
    const { data, order } = lru.resetAll();
    set({ sortBy: data, sortOrder: order });
  },
}));
