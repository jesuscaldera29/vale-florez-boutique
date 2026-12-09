import {
  Env,
  errorResponse,
  jsonResponse,
  verifyAdminRequest,
} from '../../lib/env';

interface SettingsBody {
  heroImageUrl?: string;
  whatsappNumber?: string;
}

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }
  if (!env.DB) {
    return errorResponse('Base de datos D1 (DB) no vinculada.', 503);
  }

  try {
    const body = (await request.json()) as SettingsBody;

    if (body.heroImageUrl !== undefined) {
      await env.DB.prepare(
        `INSERT INTO store_settings (key, value, updated_at)
         VALUES ('hero_image_url', ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
      )
        .bind(body.heroImageUrl.trim())
        .run();
    }

    if (body.whatsappNumber !== undefined) {
      await env.DB.prepare(
        `INSERT INTO store_settings (key, value, updated_at)
         VALUES ('whatsapp_number', ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
      )
        .bind(body.whatsappNumber.replace(/[^\d+]/g, ''))
        .run();
    }

    return jsonResponse({ updated: true });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error guardando configuración',
      500
    );
  }
};
