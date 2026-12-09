import { Product, ShippingDetails } from '../types';

export interface CatalogResponse {
  configured: boolean;
  products: Product[];
  heroImageUrl: string;
  whatsappNumber: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  shipping?: ShippingDetails | null;
  items: {
    productId: string;
    name: string;
    size: string;
    quantity: number;
    priceCop: number;
  }[];
  subtotalCop: number;
  status: string;
  createdAt: string;
}

export async function fetchCatalog(): Promise<CatalogResponse | null> {
  try {
    const res = await fetch('/api/catalog', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as CatalogResponse;
  } catch {
    return null;
  }
}

export async function submitOrder(payload: {
  shipping: ShippingDetails;
  items: {
    productId: string;
    name: string;
    size: string;
    quantity: number;
    priceCop: number;
  }[];
  subtotalCop: number;
}): Promise<void> {
  try {
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // No bloquea el flujo de WhatsApp si D1 aún no está conectado
  }
}

export async function adminLogin(password: string): Promise<{
  token: string;
  dbBound: boolean;
  r2Bound: boolean;
}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json()) as {
    token?: string;
    dbBound?: boolean;
    r2Bound?: boolean;
    error?: string;
  };
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'No se pudo iniciar sesión');
  }
  return {
    token: data.token,
    dbBound: Boolean(data.dbBound),
    r2Bound: Boolean(data.r2Bound),
  };
}

export async function uploadImageToR2(
  token: string,
  file: File
): Promise<{ key: string; url: string }> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = (await res.json()) as { key?: string; url?: string; error?: string };
  if (!res.ok || !data.url || !data.key) {
    throw new Error(data.error || 'Error al subir la imagen');
  }
  return { key: data.key, url: data.url };
}

export async function createProductApi(
  token: string,
  payload: Omit<Product, 'id' | 'slug'> & { r2Key?: string }
): Promise<void> {
  const res = await fetch('/api/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || 'Error al crear la prenda');
  }
}

export async function updateProductApi(
  token: string,
  id: string,
  payload: Partial<Product> & { r2Key?: string | null }
): Promise<void> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || 'Error al actualizar la prenda');
  }
}

export async function deleteProductApi(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || 'Error al eliminar la prenda');
  }
}

export async function updateSettingsApi(
  token: string,
  payload: { heroImageUrl?: string; whatsappNumber?: string }
): Promise<void> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || 'Error al guardar configuración');
  }
}

export async function fetchOrdersApi(token: string): Promise<OrderRecord[]> {
  const res = await fetch('/api/admin/orders', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { orders?: OrderRecord[] };
  return data.orders || [];
}

export async function updateOrderStatusApi(
  token: string,
  id: string,
  status: string
): Promise<void> {
  await fetch('/api/admin/orders', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ id, status }),
  });
}
