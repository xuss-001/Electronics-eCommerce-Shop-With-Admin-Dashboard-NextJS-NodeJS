import { create } from "zustand";
import { createLruHelpers } from "./lruHelpers";

const MAX_PAGES = 20;
const lru = createLruHelpers<number>(MAX_PAGES);

export type State = {
  pages: Record<string, number>;
  pageOrder: string[];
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
  pageOrder: [],

  getPage: (pageKey: string) => {
    return lru.getValue(
      { data: get().pages, order: get().pageOrder },
      pageKey,
      1
    );
  },

  setPage: (pageKey: string, page: number) => {
    set((state) => {
      const { data, order } = lru.setValue(
        { data: state.pages, order: state.pageOrder },
        pageKey,
        Math.max(1, page)
      );
      return { pages: data, pageOrder: order };
    });
  },

  incrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const { data, order } = lru.setValue(
        { data: state.pages, order: state.pageOrder },
        pageKey,
        currentPage + 1
      );
      return { pages: data, pageOrder: order };
    });
  },

  decrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const { data, order } = lru.setValue(
        { data: state.pages, order: state.pageOrder },
        pageKey,
        Math.max(1, currentPage - 1)
      );
      return { pages: data, pageOrder: order };
    });
  },

  resetPage: (pageKey: string) => {
    set((state) => {
      const { data, order } = lru.resetKey(
        { data: state.pages, order: state.pageOrder },
        pageKey
      );
      return { pages: data, pageOrder: order };
    });
  },

  resetAllPages: () => {
    const { data, order } = lru.resetAll();
    set({ pages: data, pageOrder: order });
  },
}));
