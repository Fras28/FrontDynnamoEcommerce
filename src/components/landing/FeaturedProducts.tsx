import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { optimizeImage } from '@/utils/image';
import { generateProductUrl, generateSlug } from '@/utils/urlUtils';
import type { Product } from '@/types';

/** Cuántos productos se muestran por categoría en la landing */
const PER_CATEGORY = 4;

const primaryImage = (p: Product) => (p.images.find((i) => i.isPrimary) ?? p.images[0])?.url ?? '';

/** Las imágenes provisorias (placehold.co) van al final: la vidriera abre con fotos reales */
const hasRealPhoto = (p: Product) => !primaryImage(p).includes('placehold.co');

const formatPrice = (price: Product['price']) => `$${Number(price).toLocaleString('es-AR')}`;

/**
 * Vidriera de la landing: algunos productos de cada categoría, con foto y precio.
 * Usa los mismos datos que el catálogo, así que refleja productos suspendidos o fotos nuevas.
 */
const FeaturedProducts = () => {
  const navigate = useNavigate();
  const { data: products, isLoading: loadingProducts } = useProducts();
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Categorías con al menos un producto activo; primero las que tienen más fotos reales
  const groups = useMemo(() => {
    if (!products || !categories) return [];
    return categories
      .map((category) => {
        const items = products
          .filter((p) => p.isActive && p.categoryId === category.id)
          .sort((a, b) => Number(hasRealPhoto(b)) - Number(hasRealPhoto(a)));
        return { category, items, total: items.length, photos: items.filter(hasRealPhoto).length };
      })
      .filter((g) => g.total > 0)
      .sort((a, b) => b.photos - a.photos);
  }, [products, categories]);

  const loading = loadingProducts || loadingCategories;
  if (!loading && groups.length === 0) return null;

  const active = groups.find((g) => g.category.id === selectedId) ?? groups[0];

  return (
    <section id="productos" className="py-20 px-4" aria-labelledby="productos-title">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 id="productos-title" className="text-4xl md:text-5xl font-black uppercase italic mb-4">
            Nuestros <span className="text-indigo-400">Productos</span>
          </h2>
          <p className="text-slate-400 text-lg">
            Extractos de hongos, bebidas fermentadas, fermentos y salsas
          </p>
        </div>

        {/* Categorías */}
        <div
          role="tablist"
          aria-label="Categorías"
          className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:justify-center [scrollbar-width:none]"
        >
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 w-36 shrink-0 rounded-full bg-slate-800/60 animate-pulse" />
              ))
            : groups.map(({ category, total }) => {
                const selected = category.id === active?.category.id;
                return (
                  <button
                    key={category.id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedId(category.id)}
                    className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                      selected
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30'
                        : 'bg-slate-900/60 border border-slate-700 text-slate-300 hover:border-indigo-500/50'
                    }`}
                  >
                    {category.name} <span className="opacity-60">· {total}</span>
                  </button>
                );
              })}
        </div>

        {/* Productos: carrusel en celular, grilla desde tablet */}
        <div
          role="tabpanel"
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 md:scroll-px-0 pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-4 md:overflow-visible [scrollbar-width:none]"
        >
          {loading
            ? Array.from({ length: PER_CATEGORY }).map((_, i) => (
                <div key={i} className="w-[68%] sm:w-[42%] md:w-auto shrink-0">
                  <div className="aspect-square rounded-3xl bg-slate-800/60 animate-pulse" />
                  <div className="h-4 mt-4 w-3/4 rounded bg-slate-800/60 animate-pulse" />
                  <div className="h-4 mt-2 w-1/3 rounded bg-slate-800/60 animate-pulse" />
                </div>
              ))
            : active?.items.slice(0, PER_CATEGORY).map((product) => (
                <button
                  key={product.id}
                  onClick={() => navigate(generateProductUrl(product.id, product.name))}
                  className="group w-[68%] sm:w-[42%] md:w-auto shrink-0 snap-start text-left bg-slate-900/60 border border-slate-800 rounded-3xl p-3 hover:border-indigo-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10"
                >
                  <div className="aspect-square overflow-hidden rounded-2xl bg-slate-800">
                    <img
                      src={optimizeImage(primaryImage(product), 300)}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <h3 className="font-black leading-snug line-clamp-2 min-h-[2.75rem]">{product.name}</h3>
                    <p className="mt-2 text-lg font-black text-indigo-300">{formatPrice(product.price)}</p>
                  </div>
                </button>
              ))}
        </div>

        {active && (
          <div className="text-center mt-8">
            <button
              onClick={() => navigate(`/catalogo?categoria=${generateSlug(active.category.name)}`)}
              className="inline-flex items-center gap-2 bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all active:scale-95"
            >
              Ver {active.total > PER_CATEGORY ? `los ${active.total}` : 'todos'} en {active.category.name}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;
