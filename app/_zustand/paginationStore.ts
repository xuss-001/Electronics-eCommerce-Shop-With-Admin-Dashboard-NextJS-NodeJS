import { create } from "zustand";

export type State = {
  page: number;
};

export type Actions = {
  incrementPage: () => void;
  decrementPage: () => void;
  setPage: (page: number) => void;
};

export const usePaginationStore = create<State & Actions>((set) => ({
  page: 1,
  incrementPage: () => {
    set((state) => {
      return { page: state.page + 1 };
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
    set(() => {
      return { page: page < 1 ? 1 : page };
    });
  },
}));
