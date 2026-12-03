import { CartItem, Product } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Clave única de un ítem del carrito: producto + variante.
 * Dos variantes del mismo producto (ej. talle S y talle M) son ítems distintos.
 */
export const getCartItemKey = (item: Pick<CartItem, 'id' | 'selectedVariantId'>): string =>
  `${item.id}-${item.selectedVariantId ?? 'base'}`;

/** Stock disponible del ítem: el de la variante si tiene, si no el del producto. */
export const getCartItemStock = (item: CartItem): number =>
  item.selectedVariant ? item.selectedVariant.stock : item.stock;

/** Texto descriptivo de la variante, ej. "Talle M · Negro". */
export const getVariantLabel = (item: CartItem): string | null => {
  const v = item.selectedVariant;
  if (!v) return null;
  const parts = [v.size?.name && `Talle ${v.size.name}`, v.color?.name].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
};

interface CartState {
  cart: CartItem[];
  isOpen: boolean;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (itemKey: string) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getTotalItems: () => number;
  setIsOpen: (isOpen: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      isOpen: false,

      addToCart: (product, quantity = 1) => {
        set((state) => {
          const key = getCartItemKey(product);
          const existingItem = state.cart.find((item) => getCartItemKey(item) === key);

          if (existingItem) {
            return {
              cart: state.cart.map((item) =>
                getCartItemKey(item) === key
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
              isOpen: true,
            };
          }

          return {
            cart: [...state.cart, { ...product, quantity }],
            isOpen: true,
          };
        });
      },

      removeFromCart: (itemKey) => {
        set((state) => ({
          cart: state.cart.filter((item) => getCartItemKey(item) !== itemKey),
        }));
      },

      updateQuantity: (itemKey, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(itemKey);
          return;
        }

        set((state) => ({
          cart: state.cart.map((item) =>
            getCartItemKey(item) === itemKey ? { ...item, quantity } : item
          ),
        }));
      },

      clearCart: () => {
        set({ cart: [] });
      },

      getTotal: () => {
        return get().cart.reduce(
          (total, item) => total + Number(item.price) * item.quantity,
          0
        );
      },

      getTotalItems: () => {
        return get().cart.reduce((total, item) => total + item.quantity, 0);
      },

      setIsOpen: (isOpen) => {
        set({ isOpen });
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
