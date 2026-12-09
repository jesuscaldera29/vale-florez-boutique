import {
  Env,
  errorResponse,
  jsonResponse,
  verifyAdminRequest,
} from '../../lib/env';

interface OrderRow {
  id: string;
  customer_name: string | null;
  customer_phone: string | null;
  items_json: string;
  subtotal_cop: number;
  status: string;
  created_at: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }
  if (!env.DB) {
    return jsonResponse({ orders: [] });
  }

  const { results } = await env.DB.prepare(
    `SELECT id, customer_name, customer_phone, items_json, subtotal_cop, status, created_at
     FROM orders
     ORDER BY created_at DESC
     LIMIT 100`
  ).all<OrderRow>();

  const orders = results.map((row) => {
    let items: unknown[] = [];
    try {
      items = JSON.parse(row.items_json) as unknown[];
    } catch {
      items = [];
    }
    return {
      id: row.id,
      customerName: row.customer_name || 'Cliente Web',
      customerPhone: row.customer_phone || '',
      items,
      subtotalCop: row.subtotal_cop,
      status: row.status,
      createdAt: row.created_at,
    };
  });

  return jsonResponse({ orders });
};

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('No autorizado', 401);
  }
  if (!env.DB) {
    return errorResponse('Base de datos D1 (DB) no vinculada.', 503);
  }

  const body = (await request.json()) as { id?: string; status?: string };
  if (!body.id || !body.status) {
    return errorResponse('ID y estado requeridos', 400);
  }

  await env.DB.prepare(`UPDATE orders SET status = ? WHERE id = ?`)
    .bind(body.status, body.id)
    .run();

  return jsonResponse({ updated: true });
};
