import type { Product } from '@/types';

/**
 * Stock real de un producto. En los productos con talles/colores el stock vive
 * en cada variante y `product.stock` queda en 0, así que se suma el de las
 * variantes activas.
 */
export const getAvailableStock = (product: Pick<Product, 'stock' | 'hasVariants' | 'variants'>): number => {
  if (!product.hasVariants) return product.stock ?? 0;
  return (product.variants ?? [])
    .filter((v) => v.isActive !== false)
    .reduce((sum, v) => sum + (v.stock ?? 0), 0);
};

/** Unidades de un producto en el carrito, sumando todas sus variantes. */
export const getQuantityInCart = (cart: Array<{ id: number; quantity: number }>, productId: number): number =>
  cart.filter((item) => item.id === productId).reduce((sum, item) => sum + item.quantity, 0);
