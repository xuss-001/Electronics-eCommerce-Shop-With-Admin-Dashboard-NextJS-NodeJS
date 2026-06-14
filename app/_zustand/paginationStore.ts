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

const touchPageKey = (
  pages: Record<string, number>,
  pageOrder: string[],
  pageKey: string
): { pages: Record<string, number>; pageOrder: string[] } => {
  const newOrder = pageOrder.filter((k) => k !== pageKey);
  newOrder.push(pageKey);
  return { pages, pageOrder: newOrder };
};

const evictIfNeeded = (
  pages: Record<string, number>,
  pageOrder: string[]
): { pages: Record<string, number>; pageOrder: string[] } => {
  let evictedPages = { ...pages };
  let evictedOrder = [...pageOrder];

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
    const state = get();
    if (!(pageKey in state.pages)) {
      return 1;
    }
    const { pages, pageOrder } = touchPageKey(state.pages, state.pageOrder, pageKey);
    set({ pages, pageOrder });
    return state.pages[pageKey];
  },

  setPage: (pageKey: string, page: number) => {
    set((state) => {
      const newPages = { ...state.pages, [pageKey]: Math.max(1, page) };
      let { pages, pageOrder } = touchPageKey(newPages, state.pageOrder, pageKey);
      const evicted = evictIfNeeded(pages, pageOrder);
      return { pages: evicted.pages, pageOrder: evicted.pageOrder };
    });
  },

  incrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const newPages = { ...state.pages, [pageKey]: currentPage + 1 };
      let { pages, pageOrder } = touchPageKey(newPages, state.pageOrder, pageKey);
      const evicted = evictIfNeeded(pages, pageOrder);
      return { pages: evicted.pages, pageOrder: evicted.pageOrder };
    });
  },

  decrementPage: (pageKey: string) => {
    set((state) => {
      const currentPage = state.pages[pageKey] ?? 1;
      const newPages = { ...state.pages, [pageKey]: Math.max(1, currentPage - 1) };
      let { pages, pageOrder } = touchPageKey(newPages, state.pageOrder, pageKey);
      const evicted = evictIfNeeded(pages, pageOrder);
      return { pages: evicted.pages, pageOrder: evicted.pageOrder };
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
