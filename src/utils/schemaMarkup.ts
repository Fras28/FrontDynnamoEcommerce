import { STORE, siteUrl } from '@/config/store';
import { generateProductUrl } from './urlUtils';

export const generateProductSchema = (product: any) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  "name": product.name,
  "image": product.images?.map((img: any) => img.url) || [],
  "description": product.description,
  "sku": `${STORE.skuPrefix}-${product.id}`,
  "brand": {
    "@type": "Brand",
    "name": STORE.name
  },
  "category": product.category?.name,
  "offers": {
    "@type": "Offer",
    "url": siteUrl(generateProductUrl(product.id, product.name)),
    "priceCurrency": "ARS",
    "price": String(product.price),
    "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    "seller": {
      "@type": "Organization",
      "name": STORE.name
    }
  },
  // Solo se publica rating si hay datos reales (Google penaliza ratings inventados)
  "aggregateRating": product.averageRating && product.reviewCount ? {
    "@type": "AggregateRating",
    "ratingValue": product.averageRating,
    "reviewCount": product.reviewCount
  } : undefined
});

export const generateOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": STORE.name,
  "alternateName": STORE.alternateName,
  "url": STORE.siteUrl,
  "description": STORE.description,
  "sameAs": STORE.social,
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "Ventas",
    "areaServed": "AR",
    "availableLanguage": "Spanish"
  }
});

export const generateFAQSchema = (faqs: Array<{ q: string, a: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(faq => ({
    "@type": "Question",
    "name": faq.q,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.a
    }
  }))
});
