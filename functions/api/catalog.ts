import { Env, jsonResponse } from '../lib/env';

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  price_cop: number;
  sizes: string;
  image_url: string;
  r2_key: string | null;
  description: string;
  fabric: string;
  is_new_arrival: number;
  is_demo: number;
  sort_order: number;
}

interface SettingRow {
  key: string;
  value: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return jsonResponse({
      configured: false,
      products: [],
      heroImageUrl: '/images/demo/hero-banner.jpg',
      whatsappNumber: '',
    });
  }

  try {
    const { results: productRows } = await env.DB.prepare(
      `SELECT id, slug, name, category, price_cop, sizes, image_url, r2_key,
              description, fabric, is_new_arrival, is_demo, sort_order
       FROM products
       ORDER BY sort_order ASC, created_at DESC`
    ).all<ProductRow>();

    const { results: settingRows } = await env.DB.prepare(
      `SELECT key, value FROM store_settings`
    ).all<SettingRow>();

    const settings = Object.fromEntries(settingRows.map((s) => [s.key, s.value]));

    const products = productRows.map((row) => {
      let parsedSizes: string[] = [];
      try {
        parsedSizes = JSON.parse(row.sizes) as string[];
      } catch {
        parsedSizes = [];
      }
      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        category: row.category,
        priceCop: row.price_cop,
        sizes: parsedSizes,
        imageUrl: row.image_url,
        r2Key: row.r2_key ?? undefined,
        description: row.description,
        fabric: row.fabric,
        isNewArrival: Boolean(row.is_new_arrival),
        isDemo: Boolean(row.is_demo),
      };
    });

    return jsonResponse({
      configured: true,
      products,
      heroImageUrl: settings.hero_image_url || '/images/demo/hero-banner.jpg',
      whatsappNumber: settings.whatsapp_number || '',
    });
  } catch (err) {
    return jsonResponse(
      {
        configured: false,
        error: err instanceof Error ? err.message : 'Database read error',
        products: [],
        heroImageUrl: '/images/demo/hero-banner.jpg',
        whatsappNumber: '',
      },
      200
    );
  }
};
