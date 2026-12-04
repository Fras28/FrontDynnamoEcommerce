// Placeholders con la misma estructura que el contenido real: evitan saltos de
// layout (CLS) y dan sensación de carga más rápida que un spinner.

const Bar = ({ className = '' }: { className?: string }) => (
  <div className={`bg-slate-800/80 rounded-lg animate-pulse ${className}`} />
);

export const ProductCardSkeleton = () => (
  <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-4 flex flex-col" aria-hidden="true">
    <Bar className="aspect-square w-full rounded-[2rem] mb-6" />
    <Bar className="h-3 w-1/3 mb-3" />
    <Bar className="h-5 w-3/4 mb-2" />
    <Bar className="h-4 w-full mb-6" />
    <div className="mt-auto flex items-center justify-between">
      <Bar className="h-7 w-24" />
      <Bar className="h-11 w-11 rounded-2xl" />
    </div>
  </div>
);

export const CatalogSkeleton = ({ count = 6 }: { count?: number }) => (
  <div role="status" aria-label="Cargando productos" className="space-y-6">
    <div className="flex gap-2 overflow-hidden">
      {Array.from({ length: 5 }).map((_, i) => (
        <Bar key={i} className="h-9 w-24 rounded-full shrink-0" />
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

export const ProductDetailSkeleton = () => (
  <div role="status" aria-label="Cargando producto" className="min-h-screen pb-20">
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex justify-between">
      <Bar className="h-10 w-28 rounded-xl" />
      <Bar className="h-10 w-10 rounded-xl" />
    </div>
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 mt-2 sm:mt-4">
      <div className="space-y-3 sm:space-y-4">
        <Bar className="aspect-square w-full rounded-2xl sm:rounded-[2.5rem]" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bar key={i} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Bar className="h-3 w-24" />
        <Bar className="h-9 w-4/5" />
        <Bar className="h-8 w-32" />
        <Bar className="h-4 w-full" />
        <Bar className="h-4 w-11/12" />
        <Bar className="h-4 w-2/3" />
        <Bar className="h-14 w-full rounded-2xl mt-6" />
      </div>
    </div>
  </div>
);

export const OrdersListSkeleton = ({ count = 3 }: { count?: number }) => (
  <div role="status" aria-label="Cargando pedidos" className="max-w-4xl mx-auto space-y-4 p-4">
    <Bar className="h-8 w-48 mb-6" />
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex justify-between">
          <Bar className="h-5 w-32" />
          <Bar className="h-6 w-24 rounded-full" />
        </div>
        <div className="flex gap-3">
          <Bar className="w-12 h-12" />
          <Bar className="w-12 h-12" />
          <Bar className="w-12 h-12" />
        </div>
        <Bar className="h-4 w-40" />
      </div>
    ))}
  </div>
);
