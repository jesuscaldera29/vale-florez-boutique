-- Migración inicial para Vale Florez Boutique (Cloudflare D1)

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_cop INTEGER NOT NULL,
  sizes TEXT NOT NULL,
  image_url TEXT NOT NULL,
  r2_key TEXT,
  description TEXT NOT NULL,
  fabric TEXT NOT NULL,
  is_new_arrival INTEGER NOT NULL DEFAULT 1,
  is_demo INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS store_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT,
  customer_phone TEXT,
  items_json TEXT NOT NULL,
  subtotal_cop INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO store_settings (key, value) VALUES
  ('hero_image_url', '/images/demo/hero-banner.jpg'),
  ('whatsapp_number', '');

INSERT OR IGNORE INTO products (
  id, slug, name, category, price_cop, sizes, image_url, description, fabric, is_new_arrival, is_demo, sort_order
) VALUES
  (
    'vf-001',
    'conjunto-esencia',
    'Conjunto Esencia',
    'Conjuntos',
    89900,
    '["S","M","L"]',
    '/images/demo/conjunto-esencia.jpg',
    'Conjunto de chaleco sastre sin mangas y pantalón de bota ancha en tono crema natural. Silueta fluida y sofisticada para días cálidos o eventos de día.',
    'Lino algodón transpirable con caída suave',
    1,
    1,
    1
  ),
  (
    'vf-002',
    'vestido-primavera',
    'Vestido Primavera',
    'Vestidos',
    79900,
    '["S","M","L"]',
    '/images/demo/vestido-primavera.jpg',
    'Vestido midi con estampado floral en tonos rosa empolvado, tirantes ajustables con lazo y falda con movimiento natural.',
    'Viscosa ligera con forro interno',
    1,
    1,
    2
  ),
  (
    'vf-003',
    'blusa-bella',
    'Blusa Bella',
    'Blusas',
    49900,
    '["XS","S","M","L"]',
    '/images/demo/blusa-bella.jpg',
    'Blusa cruzada en blanco marfil con lazo lateral ajustable en cintura y mangas cortas con volumen sutil. Ideal para elevar looks casuales o de oficina.',
    'Popelina de algodón suave',
    1,
    1,
    3
  ),
  (
    'vf-004',
    'jean-classic',
    'Jean Classic',
    'Jeans',
    99900,
    '["6","8","10","12"]',
    '/images/demo/jean-classic.jpg',
    'Jean de tiro alto con corte recto amplio y lavado azul clásico atemporal. Diseñado para estilizar la silueta con total comodidad.',
    'Denim 100% algodón estructurado',
    1,
    1,
    4
  ),
  (
    'vf-005',
    'pantalon-brisa',
    'Pantalón Brisa',
    'Pantalones',
    84900,
    '["S","M","L"]',
    '/images/demo/pantalon-brisa.jpg',
    'Pantalón palazzo de tiro alto en tono arena suave con pinzas frontales que alargan visualmente la figura.',
    'Crepé fluido de tacto fresco',
    1,
    1,
    5
  ),
  (
    'vf-006',
    'vestido-aurora',
    'Vestido Aurora',
    'Vestidos',
    109900,
    '["XS","S","M","L"]',
    '/images/demo/vestido-aurora.jpg',
    'Vestido midi lencero en satín champaña con corte al bies que se adapta suavemente al cuerpo. Elegancia minimalista para ocasiones especiales.',
    'Satín seda mate de caída pesada',
    1,
    1,
    6
  ),
  (
    'vf-007',
    'conjunto-brisa',
    'Conjunto Brisa',
    'Conjuntos',
    94900,
    '["S","M","L"]',
    '/images/demo/conjunto-brisa.jpg',
    'Blazer sastre liviano y short-falda de tiro alto en tono arena rosado. Versátil para usar junto o por separado.',
    'Mezcla de lino natural',
    1,
    1,
    7
  ),
  (
    'vf-008',
    'set-accesorios-aurelia',
    'Set Accesorios Aurelia',
    'Accesorios',
    59900,
    '["Única"]',
    '/images/demo/accesorios-aurelia.jpg',
    'Selección curada de argollas doradas minimalistas, collar doble y mini bolso estructurado en tono beige crema.',
    'Acero inoxidable bañado en oro 18k y cuero sintético premium',
    1,
    1,
    8
  );
