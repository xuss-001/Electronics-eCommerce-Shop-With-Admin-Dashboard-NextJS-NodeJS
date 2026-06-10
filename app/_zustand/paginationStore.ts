import { create } from "zustand";

export type State = {
  page: number;
  totalPages: number;
};

export type Actions = {
  incrementPage: () => void;
  decrementPage: () => void;
  setPage: (page: number) => void;
  setTotalPages: (totalPages: number) => void;
};

export const usePaginationStore = create<State & Actions>((set) => ({
  page: 1,
  totalPages: 1,
  incrementPage: () => {
    set((state) => {
      return { page: Math.min(state.page + 1, state.totalPages) };
    });
  },
  decrementPage: () => {
    set((state) => {
      if (state.page !== 1) {
        return { page: state.page - 1 };
      }
      return { page: 1 };
    });
  },
  setPage: (page: number) => {
    set((state) => {
      const clamped = page < 1 ? 1 : Math.min(page, state.totalPages);
      return { page: clamped };
    });
  },
  setTotalPages: (totalPages: number) => {
    set((state) => {
      const safeTotal = Math.max(1, totalPages);
      return {
        totalPages: safeTotal,
        page: Math.min(state.page, safeTotal),
      };
    });
  },
}));
