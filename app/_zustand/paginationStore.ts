import { create } from "zustand";

export type State = {
  pages: Record<string, number>;
};

export type Actions = {
  getPage: (pageKey: string) => number;
  setPage: (pageKey: string, page: number) => void;
  incrementPage: (pageKey: string) => void;
  decrementPage: (pageKey: string) => void;
  resetPage: (pageKey: string) => void;
  resetAllPages: () => void;
};

export const usePaginationStore = create<State & Actions>((set, get) => ({
  pages: {},

  getPage: (pageKey: string) => {
    return get().pages[pageKey] ?? 1;
  },

  setPage: (pageKey: string, page: number) => {
    set((state) => ({
      pages: { ...state.pages, [pageKey]: Math.max(1, page) },
    }));
  },

  incrementPage: (pageKey: string) => {
    set((state) => ({
      pages: { ...state.pages, [pageKey]: (state.pages[pageKey] ?? 1) + 1 },
    }));
  },

  decrementPage: (pageKey: string) => {
    set((state) => ({
      pages: {
        ...state.pages,
        [pageKey]: Math.max(1, (state.pages[pageKey] ?? 1) - 1),
      },
    }));
  },

  resetPage: (pageKey: string) => {
    set((state) => {
      const newPages = { ...state.pages };
      delete newPages[pageKey];
      return { pages: newPages };
    });
  },

  resetAllPages: () => {
    set({ pages: {} });
  },
}));
