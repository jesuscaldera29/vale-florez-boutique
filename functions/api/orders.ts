import { Env, errorResponse, jsonResponse } from '../lib/env';

interface ShippingDetails {
  firstName: string;
  lastName: string;
  phone: string;
  department: string;
  city: string;
  neighborhood: string;
  address: string;
}

interface OrderPayload {
  shipping?: ShippingDetails;
  items: {
    productId: string;
    name: string;
    size: string;
    quantity: number;
    priceCop: number;
  }[];
  subtotalCop: number;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return jsonResponse({ saved: false, reason: 'DB no configurada aún' }, 200);
  }

  try {
    const body = (await request.json()) as OrderPayload;
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return errorResponse('El pedido debe tener al menos una prenda', 400);
    }

    const s = body.shipping;
    const fullName = s
      ? `${s.firstName.trim()} ${s.lastName.trim()}`.trim()
      : 'Cliente Web';
    const phone = s?.phone?.trim() || '';

    const id = `ord-${crypto.randomUUID().slice(0, 8)}`;
    await env.DB.prepare(
      `INSERT INTO orders (id, customer_name, customer_phone, items_json, shipping_json, subtotal_cop, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pendiente')`
    )
      .bind(
        id,
        fullName || 'Cliente Web',
        phone,
        JSON.stringify(body.items),
        s ? JSON.stringify(s) : null,
        Number(body.subtotalCop) || 0
      )
      .run();

    return jsonResponse({ saved: true, id }, 201);
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Error guardando pedido',
      500
    );
  }
};
