import { Category, Product } from '../types';

export const CATEGORIES: Category[] = [
  'Vestidos',
  'Conjuntos',
  'Blusas',
  'Jeans',
  'Pantalones',
  'Accesorios',
];

export const HERO_BANNER_IMAGE = '/images/demo/hero-banner.jpg';

/**
 * Catálogo inicial de demostración.
 * En la Fase 2 (Cloudflare Workers + D1 + R2), estos registros se cargarán desde D1
 * y las imágenes en `imageUrl` serán reemplazadas por las fotografías reales en R2
 * desde el panel administrativo.
 */
export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'vf-001',
    slug: 'conjunto-esencia',
    name: 'Conjunto Esencia',
    category: 'Conjuntos',
    priceCop: 89900,
    sizes: ['S', 'M', 'L'],
    imageUrl: '/images/demo/conjunto-esencia.jpg',
    description:
      'Conjunto de chaleco sastre sin mangas y pantalón de bota ancha en tono crema natural. Silueta fluida y sofisticada para días cálidos o eventos de día.',
    fabric: 'Lino algodón transpirable con caída suave',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-002',
    slug: 'vestido-primavera',
    name: 'Vestido Primavera',
    category: 'Vestidos',
    priceCop: 79900,
    sizes: ['S', 'M', 'L'],
    imageUrl: '/images/demo/vestido-primavera.jpg',
    description:
      'Vestido midi con estampado floral en tonos rosa empolvado, tirantes ajustables con lazo y falda con movimiento natural.',
    fabric: 'Viscosa ligera con forro interno',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-003',
    slug: 'blusa-bella',
    name: 'Blusa Bella',
    category: 'Blusas',
    priceCop: 49900,
    sizes: ['XS', 'S', 'M', 'L'],
    imageUrl: '/images/demo/blusa-bella.jpg',
    description:
      'Blusa cruzada en blanco marfil con lazo lateral ajustable en cintura y mangas cortas con volumen sutil. Ideal para elevar looks casuales o de oficina.',
    fabric: 'Popelina de algodón suave',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-004',
    slug: 'jean-classic',
    name: 'Jean Classic',
    category: 'Jeans',
    priceCop: 99900,
    sizes: ['6', '8', '10', '12'],
    imageUrl: '/images/demo/jean-classic.jpg',
    description:
      'Jean de tiro alto con corte recto amplio y lavado azul clásico atemporal. Diseñado para estilizar la silueta con total comodidad.',
    fabric: 'Denim 100% algodón estructurado',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-005',
    slug: 'pantalon-brisa',
    name: 'Pantalón Brisa',
    category: 'Pantalones',
    priceCop: 84900,
    sizes: ['S', 'M', 'L'],
    imageUrl: '/images/demo/pantalon-brisa.jpg',
    description:
      'Pantalón palazzo de tiro alto en tono arena suave con pinzas frontales que alargan visualmente la figura.',
    fabric: 'Crepé fluido de tacto fresco',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-006',
    slug: 'vestido-aurora',
    name: 'Vestido Aurora',
    category: 'Vestidos',
    priceCop: 109900,
    sizes: ['XS', 'S', 'M', 'L'],
    imageUrl: '/images/demo/vestido-aurora.jpg',
    description:
      'Vestido midi lencero en satín champaña con corte al bies que se adapta suavemente al cuerpo. Elegancia minimalista para ocasiones especiales.',
    fabric: 'Satín seda mate de caída pesada',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-007',
    slug: 'conjunto-brisa',
    name: 'Conjunto Brisa',
    category: 'Conjuntos',
    priceCop: 94900,
    sizes: ['S', 'M', 'L'],
    imageUrl: '/images/demo/conjunto-brisa.jpg',
    description:
      'Blazer sastre liviano y short-falda de tiro alto en tono arena rosado. Versátil para usar junto o por separado.',
    fabric: 'Mezcla de lino natural',
    isNewArrival: true,
    isDemo: true,
  },
  {
    id: 'vf-008',
    slug: 'set-accesorios-aurelia',
    name: 'Set Accesorios Aurelia',
    category: 'Accesorios',
    priceCop: 59900,
    sizes: ['Única'],
    imageUrl: '/images/demo/accesorios-aurelia.jpg',
    description:
      'Selección curada de argollas doradas minimalistas, collar doble y mini bolso estructurado en tono beige crema.',
    fabric: 'Acero inoxidable bañado en oro 18k y cuero sintético premium',
    isNewArrival: true,
    isDemo: true,
  },
];
