import {
  Env,
  errorResponse,
  jsonResponse,
  verifyAdminRequest,
} from '../../../lib/env';

interface UpdateProductBody {
  name?: string;
  category?: string;
  priceCop?: number;
  sizes?: string[];
  imageUrl?: string;
  r2Key?: string | null;
  description?: string;
  fabric?: string;
  isNewArrival?: boolean;
  isDemo?: boolean;
}

export const onRequestPut: PagesFunction<Env> = async ({
  params,
  request,
  env,
}) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }
  if (!env.DB) {
    return errorResponse('Base de datos D1 (DB) no vinculada.', 503);
  }

  const id = String(params.id || '');
  if (!id) return errorResponse('ID requerido', 400);

  try {
    const existing = await env.DB.prepare(
      `SELECT id, r2_key FROM products WHERE id = ?`
    )
      .bind(id)
      .first<{ id: string; r2_key: string | null }>();

    if (!existing) {
      return errorResponse('Prenda no encontrada', 404);
    }

    const body = (await request.json()) as UpdateProductBody;

    // Si se reemplaza una imagen que estaba en R2, eliminamos la anterior de R2
    if (
      body.r2Key &&
      existing.r2_key &&
      existing.r2_key !== body.r2Key &&
      env.BUCKET
    ) {
      await env.BUCKET.delete(existing.r2_key).catch(() => undefined);
    }

    await env.DB.prepare(
      `UPDATE products SET
         name = COALESCE(?, name),
         category = COALESCE(?, category),
         price_cop = COALESCE(?, price_cop),
         sizes = COALESCE(?, sizes),
         image_url = COALESCE(?, image_url),
         r2_key = COALESCE(?, r2_key),
         description = COALESCE(?, description),
         fabric = COALESCE(?, fabric),
         is_new_arrival = COALESCE(?, is_new_arrival),
         is_demo = COALESCE(?, is_demo)
       WHERE id = ?`
    )
      .bind(
        body.name !== undefined ? body.name.trim() : null,
        body.category !== undefined ? body.category.trim() : null,
        body.priceCop !== undefined
          ? Math.max(0, Math.round(Number(body.priceCop)))
          : null,
        body.sizes !== undefined ? JSON.stringify(body.sizes) : null,
        body.imageUrl !== undefined ? body.imageUrl.trim() : null,
        body.r2Key !== undefined ? body.r2Key : null,
        body.description !== undefined ? body.description.trim() : null,
        body.fabric !== undefined ? body.fabric.trim() : null,
        body.isNewArrival !== undefined ? (body.isNewArrival ? 1 : 0) : null,
        body.isDemo !== undefined ? (body.isDemo ? 1 : 0) : null,
        id
      )
      .run();

    return jsonResponse({ updated: true, id });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error actualizando prenda',
      500
    );
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({
  params,
  request,
  env,
}) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }
  if (!env.DB) {
    return errorResponse('Base de datos D1 (DB) no vinculada.', 503);
  }

  const id = String(params.id || '');
  if (!id) return errorResponse('ID requerido', 400);

  try {
    const existing = await env.DB.prepare(
      `SELECT r2_key FROM products WHERE id = ?`
    )
      .bind(id)
      .first<{ r2_key: string | null }>();

    if (existing?.r2_key && env.BUCKET) {
      await env.BUCKET.delete(existing.r2_key).catch(() => undefined);
    }

    await env.DB.prepare(`DELETE FROM products WHERE id = ?`).bind(id).run();
    return jsonResponse({ deleted: true, id });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error eliminando prenda',
      500
    );
  }
};
