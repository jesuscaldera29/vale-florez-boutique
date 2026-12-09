import {
  Env,
  errorResponse,
  jsonResponse,
  slugify,
  verifyAdminRequest,
} from '../../lib/env';

interface CreateProductBody {
  name: string;
  category: string;
  priceCop: number;
  sizes: string[];
  imageUrl: string;
  r2Key?: string;
  description: string;
  fabric: string;
  isNewArrival?: boolean;
  isDemo?: boolean;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }

  if (!env.DB) {
    return errorResponse('Base de datos D1 (DB) no vinculada.', 503);
  }

  try {
    const body = (await request.json()) as CreateProductBody;
    if (!body.name?.trim() || !body.category?.trim() || !body.imageUrl?.trim()) {
      return errorResponse('Nombre, categoría e imagen son obligatorios.', 400);
    }

    const id = `vf-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(body.name)}-${id.slice(-4)}`;

    await env.DB.prepare(
      `INSERT INTO products (
         id, slug, name, category, price_cop, sizes, image_url, r2_key,
         description, fabric, is_new_arrival, is_demo, sort_order
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
    )
      .bind(
        id,
        slug,
        body.name.trim(),
        body.category.trim(),
        Math.max(0, Math.round(Number(body.priceCop) || 0)),
        JSON.stringify(Array.isArray(body.sizes) ? body.sizes : ['S', 'M', 'L']),
        body.imageUrl.trim(),
        body.r2Key?.trim() || null,
        body.description?.trim() || '',
        body.fabric?.trim() || '',
        body.isNewArrival === false ? 0 : 1,
        body.isDemo ? 1 : 0
      )
      .run();

    return jsonResponse({ id, slug }, 201);
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error creando prenda',
      500
    );
  }
};
