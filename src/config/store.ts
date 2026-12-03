// src/config/store.ts
// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN MULTI-TENANT: un solo lugar con los datos de cada comercio.
//
// Cada deploy elige su comercio con la variable de entorno:
//   VITE_STORE_SLUG=alquimystic | grupo-gregori | look-arround
//
// Si no está definida, se usa 'alquimystic'.
// ─────────────────────────────────────────────────────────────────────────────

export type StoreSlug = 'alquimystic' | 'grupo-gregori' | 'look-arround';

/** Claves de los temas definidos en storeTheme.ts */
export type ThemeKey = 'alquemystic' | 'gregories' | 'lookarround';

export interface StorePaymentInfo {
  transfer: {
    bankName: string;
    accountType: string;
    accountNumber: string;
    cbu: string;
    alias: string;
    holder: string;
    cuit: string;
  };
  cash: {
    address: string;
    hours: string;
    phone: string;
    email: string;
  };
}

export interface StoreConfig {
  /** Valor que se envía al backend en el header X-Store-ID */
  slug: StoreSlug;
  themeKey: ThemeKey;
  name: string;
  alternateName?: string;
  /** Sufijo del <title> de cada página */
  tagline: string;
  description: string;
  keywords: string;
  /** URL pública del sitio, sin barra final */
  siteUrl: string;
  /** Prefijo del SKU en el schema de productos */
  skuPrefix: string;
  social: string[];
  /**
   * ⚠️ Datos de pago que ven los clientes al elegir transferencia o efectivo.
   * Si es null, la pantalla de instrucciones avisa que los datos no están cargados.
   */
  payment: StorePaymentInfo | null;
}

const STORES: Record<StoreSlug, StoreConfig> = {
  alquimystic: {
    slug: 'alquimystic',
    themeKey: 'alquemystic',
    name: 'Alquimystic',
    alternateName: 'Alquimystic Fermentos & Fungis',
    tagline: 'Alquimystic - Hongos Adaptógenos',
    description:
      'Explora todo sobre los mejores hongos adaptógenos medicinales. Reishi, Ashwagandha, Cordyceps y más para tu bienestar natural.',
    keywords:
      'hongos adaptógenos, hongos medicinales, reishi, ashwagandha, cordyceps, melena de león, bienestar natural, suplementos naturales argentina',
    siteUrl: 'https://alquimystic.com.ar',
    skuPrefix: 'ALQ',
    social: ['https://instagram.com/alquimystic', 'https://facebook.com/alquimystic'],
    // TODO: cargar los datos bancarios y de contacto reales. Hasta entonces la
    // pantalla de instrucciones de pago muestra un aviso en lugar de datos falsos.
    payment: null,
  },
  'grupo-gregori': {
    slug: 'grupo-gregori',
    themeKey: 'gregories',
    name: 'Grupo Gregori',
    tagline: 'Grupo Gregori',
    description: 'Tienda online de Grupo Gregori.',
    keywords: '',
    siteUrl: 'https://front-dynnamo-ecommerce.vercel.app',
    skuPrefix: 'GRE',
    social: [],
    payment: null,
  },
  'look-arround': {
    slug: 'look-arround',
    themeKey: 'lookarround',
    name: 'Look Arround',
    tagline: 'Look Arround',
    description: 'Tienda online de Look Arround.',
    keywords: '',
    siteUrl: 'https://front-dynnamo-ecommerce.vercel.app',
    skuPrefix: 'LOO',
    social: [],
    payment: null,
  },
};

const requestedSlug = import.meta.env.VITE_STORE_SLUG as string | undefined;

if (requestedSlug && !(requestedSlug in STORES)) {
  console.warn(
    `[store] VITE_STORE_SLUG="${requestedSlug}" no existe. Valores válidos: ${Object.keys(STORES).join(', ')}. Se usa "alquimystic".`
  );
}

/** Comercio activo en este deploy. */
export const STORE: StoreConfig =
  (requestedSlug && STORES[requestedSlug as StoreSlug]) || STORES.alquimystic;

/** Arma una URL absoluta del sitio a partir de un path ("/productos/1-x"). */
export const siteUrl = (path = '/'): string =>
  `${STORE.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
