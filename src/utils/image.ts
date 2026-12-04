/**
 * Optimiza URLs de Cloudinary: formato automático (WebP/AVIF según el navegador),
 * calidad automática y ancho máximo. Cualquier otra URL se devuelve sin cambios.
 *
 *   optimizeImage('https://res.cloudinary.com/x/image/upload/v1/p.png', 400)
 *   → 'https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_400/v1/p.png'
 */
export const optimizeImage = (url: string | null | undefined, width: number): string => {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;

  const [prefix, rest] = url.split('/image/upload/');
  // Si ya trae transformaciones (ej. "w_300,..."), no se tocan
  if (/^[a-z]{1,3}_[^/]+\//.test(rest) && !/^v\d+\//.test(rest)) return url;

  // Densidad 2x para pantallas retina, redondeado para aprovechar la cache de Cloudinary
  const w = Math.ceil((width * 2) / 100) * 100;
  return `${prefix}/image/upload/f_auto,q_auto,c_limit,w_${w}/${rest}`;
};
