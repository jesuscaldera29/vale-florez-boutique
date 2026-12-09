import {
  createAdminToken,
  Env,
  errorResponse,
  getAdminPassword,
  jsonResponse,
} from '../../lib/env';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = (await request.json()) as { password?: string };
    const provided = (body.password || '').trim();

    if (!provided || provided !== getAdminPassword(env)) {
      return errorResponse('Clave de acceso incorrecta', 401);
    }

    const token = await createAdminToken(env);
    return jsonResponse({
      token,
      dbBound: Boolean(env.DB),
      r2Bound: Boolean(env.BUCKET),
    });
  } catch {
    return errorResponse('Solicitud inválida', 400);
  }
};
