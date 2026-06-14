import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { safeLocalStorage } from "./safeStorage";

export type State = {
  wishlist: ProductInWishlist[];
  wishQuantity: number;
  hasHydrated: boolean;
};

export type Actions = {
  addToWishlist: (product: ProductInWishlist) => void;
  removeFromWishlist: (id: string) => void;
  setWishlist: (wishlist: ProductInWishlist[]) => void;
  clearWishlist: () => void;
  setHasHydrated: (hydrated: boolean) => void;
};

export const useWishlistStore = create<State & Actions>()(
  persist(
    (set) => ({
      wishlist: [],
      wishQuantity: 0,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      addToWishlist: (product) => {
        set((state) => {
          const productInWishlist = state.wishlist.find(
            (item) => product.id === item.id
          );

          if (productInWishlist === undefined) {
            const newWishlist = [...state.wishlist, product];
            return { wishlist: newWishlist, wishQuantity: newWishlist.length };
          } else {
            return { wishlist: [...state.wishlist], wishQuantity: state.wishlist.length };
          }
        });
      },
      removeFromWishlist: (id) => {
        set((state) => {
          const productInWishlist = state.wishlist.find((item) => id === item.id);

          if (productInWishlist === undefined) {
            return { wishlist: [...state.wishlist], wishQuantity: state.wishlist.length };
          } else {
            const newWishlist = state.wishlist.filter((item) => item.id !== id);
            return { wishlist: [...newWishlist], wishQuantity: newWishlist.length };
          }
        });
      },
      setWishlist: (wishlist: ProductInWishlist[]) => {
        set(() => {
          return { wishlist: [...wishlist], wishQuantity: wishlist.length };
        });
      },
      clearWishlist: () => {
        set({ wishlist: [], wishQuantity: 0 });
      },
    }),
    {
      name: "wishlist-storage",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ wishlist: state.wishlist, wishQuantity: state.wishQuantity }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
