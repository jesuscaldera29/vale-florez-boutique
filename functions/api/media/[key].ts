import { Env, errorResponse } from '../../lib/env';

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  if (!env.BUCKET) {
    return errorResponse('R2 bucket no configurado', 503);
  }

  const key = Array.isArray(params.key) ? params.key.join('/') : params.key;
  if (!key) {
    return errorResponse('Clave de imagen requerida', 400);
  }

  const object = await env.BUCKET.get(key);
  if (!object) {
    return new Response('Imagen no encontrada', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
};
