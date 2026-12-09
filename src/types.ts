export type Category =
  | 'Vestidos'
  | 'Conjuntos'
  | 'Blusas'
  | 'Jeans'
  | 'Pantalones'
  | 'Accesorios';

export type NavTab = 'inicio' | 'catalogo' | 'favoritos' | 'bolsa';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  priceCop: number;
  sizes: string[];
  imageUrl: string;
  description: string;
  fabric: string;
  isNewArrival: boolean;
  isDemo: boolean;
}

export interface BagItem {
  productId: string;
  size: string;
  quantity: number;
}
