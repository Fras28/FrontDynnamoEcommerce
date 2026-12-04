import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoritesApi } from '@/api/endpoints';
import { notifications } from '@mantine/notifications';
import { useAuthStore } from '@/store/authStore';
import type { Product } from '@/types';

const FAVORITES_KEY = ['favorites'] as const;

type Favorite = { productId: number; product?: Partial<Product> & { id: number } };

export const useFavorites = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  // Una sola consulta compartida por todos los componentes (React Query deduplica).
  // Sin sesión no se pide: evitaría un 401 y la redirección al login.
  const { data: favorites = [], isLoading } = useQuery<Favorite[]>({
    queryKey: FAVORITES_KEY,
    queryFn: favoritesApi.getUserFavorites,
    enabled: !!user,
    staleTime: 60_000,
  });

  const isFavorite = (productId: number) => favorites.some((f) => f.productId === productId);

  // Actualización optimista: el corazón cambia al instante y se revierte si falla
  const toggleMutation = useMutation({
    mutationFn: (productId: number) => favoritesApi.toggle(productId),
    onMutate: async (productId: number) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_KEY });
      const previous = queryClient.getQueryData<Favorite[]>(FAVORITES_KEY) ?? [];

      const exists = previous.some((f) => f.productId === productId);
      const product =
        queryClient.getQueryData<Product[]>(['products'])?.find((p) => p.id === productId) ??
        queryClient.getQueryData<Product>(['product', productId]);

      queryClient.setQueryData<Favorite[]>(
        FAVORITES_KEY,
        exists
          ? previous.filter((f) => f.productId !== productId)
          : [...previous, { productId, product: product ?? { id: productId } }],
      );
      return { previous };
    },
    onError: (_error, _productId, context) => {
      if (context?.previous) queryClient.setQueryData(FAVORITES_KEY, context.previous);
      notifications.show({
        title: 'Error',
        message: 'No se pudo actualizar favoritos. Intentá de nuevo.',
        color: 'red',
      });
    },
    onSuccess: (data) => {
      notifications.show({
        title: data.action === 'added' ? '¡Me encanta!' : 'Favorito eliminado',
        message: data.message,
        color: data.action === 'added' ? 'pink' : 'gray',
      });
    },
    // Sincroniza con el servidor (trae los datos completos del producto agregado)
    onSettled: () => queryClient.invalidateQueries({ queryKey: FAVORITES_KEY }),
  });

  return {
    favorites,
    isLoading,
    isFavorite,
    toggleFavorite: toggleMutation.mutate,
    isToggling: toggleMutation.isPending,
  };
};
