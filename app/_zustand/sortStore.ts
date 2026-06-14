import { create } from "zustand";

export type State = {
  sortBy: Record<string, string>;
};

export type Actions = {
  getSortBy: (pageKey: string) => string;
  changeSortBy: (pageKey: string, mode: string) => void;
  resetSortBy: (pageKey: string) => void;
  resetAllSortBy: () => void;
};

export const useSortStore = create<State & Actions>((set, get) => ({
  sortBy: {},

  getSortBy: (pageKey: string) => {
    return get().sortBy[pageKey] ?? "defaultSort";
  },

  changeSortBy: (pageKey: string, mode: string) => {
    set((state) => ({
      sortBy: { ...state.sortBy, [pageKey]: mode },
    }));
  },

  resetSortBy: (pageKey: string) => {
    set((state) => {
      const newSortBy = { ...state.sortBy };
      delete newSortBy[pageKey];
      return { sortBy: newSortBy };
    });
  },

  resetAllSortBy: () => {
    set({ sortBy: {} });
  },
}));
