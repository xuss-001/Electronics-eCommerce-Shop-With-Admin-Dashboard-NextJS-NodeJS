import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ProductInCart = {
  id: string;
  title: string;
  price: number;
  image: string;
  amount: number;
};

export type State = {
  products: ProductInCart[];
  allQuantity: number;
  total: number;
};

export type Actions = {
  addToCart: (newProduct: ProductInCart) => void;
  removeFromCart: (id: string) => void;
  updateCartAmount: (id: string, quantity: number) => void;
  calculateTotals: () => void;
  clearCart: () => void;
};

const calculateTotalsFromProducts = (products: ProductInCart[]) => {
  let allQuantity = 0;
  let total = 0;
  products.forEach((item) => {
    allQuantity += item.amount;
    total += item.amount * item.price;
  });
  return { allQuantity, total };
};

export const useProductStore = create<State & Actions>()(
  persist(
    (set) => ({
      products: [],
      allQuantity: 0,
      total: 0,
      addToCart: (newProduct) => {
        set((state) => {
          const cartItem = state.products.find(
            (item) => item.id === newProduct.id
          );
          let newProducts: ProductInCart[];
          if (!cartItem) {
            newProducts = [...state.products, newProduct];
          } else {
            newProducts = state.products.map((product) => {
              if (product.id === cartItem.id) {
                return { ...product, amount: product.amount + newProduct.amount };
              }
              return product;
            });
          }
          const { allQuantity, total } = calculateTotalsFromProducts(newProducts);
          return { products: newProducts, allQuantity, total };
        });
      },
      clearCart: () => {
        return {
          products: [],
          allQuantity: 0,
          total: 0,
        };
      },
      removeFromCart: (id) => {
        set((state) => {
          const newProducts = state.products.filter(
            (product: ProductInCart) => product.id !== id
          );
          const { allQuantity, total } = calculateTotalsFromProducts(newProducts);
          return { products: newProducts, allQuantity, total };
        });
      },

      calculateTotals: () => {
        set((state) => {
          const { allQuantity, total } = calculateTotalsFromProducts(state.products);
          return { allQuantity, total };
        });
      },
      updateCartAmount: (id, amount) => {
        set((state) => {
          const cartItem = state.products.find((item) => item.id === id);
          if (!cartItem) {
            return { products: [...state.products] };
          }
          const newProducts = state.products.map((product) => {
            if (product.id === cartItem.id) {
              return { ...product, amount: amount };
            }
            return product;
          });
          const { allQuantity, total } = calculateTotalsFromProducts(newProducts);
          return { products: newProducts, allQuantity, total };
        });
      },
    }),
    {
      name: "products-storage",
      storage: createJSONStorage(() => sessionStorage),
      onRehydrateStorage: () => (state) => {
        if (state && state.products && Array.isArray(state.products)) {
          const { allQuantity, total } = calculateTotalsFromProducts(state.products);
          state.allQuantity = allQuantity;
          state.total = total;
        }
      },
    }
  )
);
