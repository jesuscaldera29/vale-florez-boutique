import {
  Env,
  errorResponse,
  jsonResponse,
  verifyAdminRequest,
} from '../../lib/env';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }

  if (!env.BUCKET) {
    return errorResponse(
      'El bucket R2 (BUCKET) aún no está vinculado en Cloudflare Pages.',
      503
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return errorResponse('Adjunta una imagen válida en el campo "file"', 400);
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return errorResponse(
        'Formato no permitido. Usa JPG, PNG, WebP o AVIF.',
        400
      );
    }

    if (file.size > MAX_BYTES) {
      return errorResponse('La imagen supera el máximo permitido de 10 MB.', 400);
    }

    const ext =
      file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp'
        ? 'webp'
        : file.type === 'image/avif'
        ? 'avif'
        : 'jpg';

    const key = `prendas-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    await env.BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: {
        contentType: file.type,
      },
    });

    return jsonResponse({
      key,
      url: `/api/media/${key}`,
    });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error subiendo imagen a R2',
      500
    );
  }
};
