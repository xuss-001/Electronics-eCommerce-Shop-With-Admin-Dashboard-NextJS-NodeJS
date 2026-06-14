import { create } from "zustand";

const MAX_PAGES = 20;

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

const touchAndEvict = (
  pages: Record<string, number>,
  pageOrder: string[],
  pageKey: string
): { pages: Record<string, number>; pageOrder: string[] } => {
  const newOrder = pageOrder.filter((k) => k !== pageKey);
  newOrder.push(pageKey);

  let evictedPages = { ...pages };
  let evictedOrder = [...newOrder];

  while (evictedOrder.length > MAX_PAGES) {
    const oldestKey = evictedOrder.shift();
    if (oldestKey && oldestKey in evictedPages) {
      delete evictedPages[oldestKey];
    }
  }

  return { pages: evictedPages, pageOrder: evictedOrder };
};

export const usePaginationStore = create<State & Actions>((set, get) => ({
  pages: {},
  pageOrder: [],

  getPage: (pageKey: string) => {
    return get().pages[pageKey] ?? 1;
  },

  setPage: (pageKey: string, page: number) => {
    set((state) => {
      const newPages = { ...state.pages, [pageKey]: Math.max(1, page) };
      return touchAndEvict(newPages, state.pageOrder, pageKey);
    });
  },

  incrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const newPages = { ...state.pages, [pageKey]: currentPage + 1 };
      return touchAndEvict(newPages, state.pageOrder, pageKey);
    });
  },

  decrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const newPages = { ...state.pages, [pageKey]: Math.max(1, currentPage - 1) };
      return touchAndEvict(newPages, state.pageOrder, pageKey);
    });
  },

  resetPage: (pageKey: string) => {
    set((state) => {
      const newPages = { ...state.pages };
      delete newPages[pageKey];
      const newOrder = state.pageOrder.filter((k) => k !== pageKey);
      return { pages: newPages, pageOrder: newOrder };
    });
  },

  resetAllPages: () => {
    set({ pages: {}, pageOrder: [] });
  },
}));
