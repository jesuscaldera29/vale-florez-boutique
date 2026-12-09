import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Edit3,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { Category, Product } from '../types';
import { formatCop } from '../utils/format';
import {
  adminLogin,
  createProductApi,
  deleteProductApi,
  fetchOrdersApi,
  OrderRecord,
  updateOrderStatusApi,
  updateProductApi,
  updateSettingsApi,
  uploadImageToR2,
} from '../utils/api';

interface AdminPanelProps {
  products: Product[];
  heroImageUrl: string;
  whatsappNumber: string;
  dbConfigured: boolean;
  onRefreshCatalog: () => Promise<void>;
  onExitAdmin: () => void;
}

const ADMIN_TOKEN_KEY = 'vf_boutique_admin_token_v1';

interface ProductFormState {
  id?: string;
  name: string;
  category: Category;
  priceCop: string;
  sizesText: string;
  imageUrl: string;
  r2Key?: string;
  description: string;
  fabric: string;
  isNewArrival: boolean;
  isDemo: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'Vestidos',
  priceCop: '',
  sizesText: 'S, M, L',
  imageUrl: '',
  description: '',
  fabric: '',
  isNewArrival: true,
  isDemo: false,
};

export function AdminPanel({
  products,
  heroImageUrl,
  whatsappNumber,
  dbConfigured,
  onRefreshCatalog,
  onExitAdmin,
}: AdminPanelProps) {
  const [token, setToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'prendas' | 'portada' | 'pedidos'>('prendas');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [editingForm, setEditingForm] = useState<ProductFormState | null>(null);
  const [savingForm, setSavingForm] = useState(false);
  const [uploadingFormImg, setUploadingFormImg] = useState(false);

  const [heroInput, setHeroInput] = useState(heroImageUrl);
  const [waInput, setWaInput] = useState(whatsappNumber);
  const [savingSettings, setSavingSettings] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const quickFileInputRef = useRef<HTMLInputElement | null>(null);
  const quickTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    setHeroInput(heroImageUrl);
  }, [heroImageUrl]);

  useEffect(() => {
    setWaInput(whatsappNumber);
  }, [whatsappNumber]);

  useEffect(() => {
    if (token && tab === 'pedidos') {
      fetchOrdersApi(token).then(setOrders);
    }
  }, [token, tab]);

  const showStatus = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(password);
      setToken(res.token);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Error de acceso');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  };

  const handleQuickReplacePhoto = (productId: string) => {
    quickTargetIdRef.current = productId;
    quickFileInputRef.current?.click();
  };

  const onQuickFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const productId = quickTargetIdRef.current;
    e.target.value = '';
    if (!file || !productId) return;

    setBusyId(productId);
    try {
      const uploaded = await uploadImageToR2(token, file);
      await updateProductApi(token, productId, {
        imageUrl: uploaded.url,
        r2Key: uploaded.key,
        isDemo: false,
      });
      await onRefreshCatalog();
      showStatus('ok', 'Fotografía actualizada en R2 y guardada en D1.');
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'No se pudo subir la foto.'
      );
    } finally {
      setBusyId(null);
      quickTargetIdRef.current = null;
    }
  };

  const openEditModal = (product: Product) => {
    setEditingForm({
      id: product.id,
      name: product.name,
      category: product.category,
      priceCop: String(product.priceCop),
      sizesText: product.sizes.join(', '),
      imageUrl: product.imageUrl,
      description: product.description,
      fabric: product.fabric,
      isNewArrival: product.isNewArrival,
      isDemo: product.isDemo,
    });
  };

  const handleFormImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingForm) return;
    setUploadingFormImg(true);
    try {
      const uploaded = await uploadImageToR2(token, file);
      setEditingForm({
        ...editingForm,
        imageUrl: uploaded.url,
        r2Key: uploaded.key,
        isDemo: false,
      });
      showStatus('ok', 'Imagen subida a R2.');
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'Error subiendo imagen'
      );
    } finally {
      setUploadingFormImg(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    setSavingForm(true);
    try {
      const sizes = editingForm.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingForm.id) {
        await updateProductApi(token, editingForm.id, {
          name: editingForm.name,
          category: editingForm.category,
          priceCop: Number(editingForm.priceCop) || 0,
          sizes: sizes.length > 0 ? sizes : ['Única'],
          imageUrl: editingForm.imageUrl,
          r2Key: editingForm.r2Key,
          description: editingForm.description,
          fabric: editingForm.fabric,
          isNewArrival: editingForm.isNewArrival,
          isDemo: editingForm.isDemo,
        });
        showStatus('ok', 'Prenda actualizada correctamente.');
      } else {
        await createProductApi(token, {
          name: editingForm.name,
          category: editingForm.category,
          priceCop: Number(editingForm.priceCop) || 0,
          sizes: sizes.length > 0 ? sizes : ['Única'],
          imageUrl: editingForm.imageUrl,
          r2Key: editingForm.r2Key,
          description: editingForm.description,
          fabric: editingForm.fabric,
          isNewArrival: editingForm.isNewArrival,
          isDemo: editingForm.isDemo,
        });
        showStatus('ok', 'Nueva prenda publicada en el catálogo.');
      }
      setEditingForm(null);
      await onRefreshCatalog();
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'Error guardando prenda'
      );
    } finally {
      setSavingForm(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return;
    setBusyId(product.id);
    try {
      await deleteProductApi(token, product.id);
      await onRefreshCatalog();
      showStatus('ok', 'Prenda eliminada.');
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'Error eliminando prenda'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSavingSettings(true);
    try {
      const uploaded = await uploadImageToR2(token, file);
      setHeroInput(uploaded.url);
      await updateSettingsApi(token, { heroImageUrl: uploaded.url });
      await onRefreshCatalog();
      showStatus('ok', 'Fotografía principal actualizada.');
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'Error subiendo portada'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateSettingsApi(token, {
        heroImageUrl: heroInput,
        whatsappNumber: waInput,
      });
      await onRefreshCatalog();
      showStatus('ok', 'Configuración de tienda guardada.');
    } catch (err) {
      showStatus(
        'err',
        err instanceof Error ? err.message : 'Error guardando configuración'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#FBF8F3] text-[#1C1917] flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm bg-[#F3ECE2]/60 border border-[#E8DFD3] rounded-2xl p-7">
          <div className="text-center mb-6">
            <p className="font-serif text-3xl text-[#1C1917] leading-none">
              Vale Florez
            </p>
            <p className="text-[9px] tracking-[0.35em] uppercase text-[#6E655F] mt-1">
              PANEL ADMINISTRATIVO
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] tracking-[0.18em] uppercase text-[#6E655F] mb-1.5">
                Clave de acceso
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E655F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu clave"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[14px] focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            {loginError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13.5px] font-medium hover:bg-[#332E2A] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Verificando...' : 'Ingresar al panel'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 w-full text-center text-xs text-[#6E655F] hover:text-[#1C1917] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda pública
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#1C1917] pb-16">
      <header className="sticky top-0 z-30 bg-[#FBF8F3]/95 backdrop-blur-sm border-b border-[#EAE3D9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 text-[13px] text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver tienda
          </button>

          <div className="text-center">
            <p className="font-serif text-2xl leading-none">Vale Florez</p>
            <p className="text-[8.5px] tracking-[0.35em] uppercase text-[#6E655F] mt-1">
              ADMINISTRACIÓN
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-[13px] text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Salir
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {!dbConfigured && (
          <div className="mb-6 p-4 rounded-xl bg-[#F3ECE2] border border-[#E8DFD3] text-[13px] text-[#1C1917]">
            <strong>Modo local / D1 pendiente de vincular:</strong> Estás viendo el
            catálogo de demostración. Para guardar cambios y fotos reales en producción,
            vincula la base de datos <strong>D1 (DB)</strong> y el bucket{' '}
            <strong>R2 (BUCKET)</strong> en Cloudflare Pages y ejecuta{' '}
            <code className="px-1.5 py-0.5 bg-[#FBF8F3] rounded border border-[#E8DFD3] text-xs">
              migrations/0001_init.sql
            </code>
            .
          </div>
        )}

        {statusMsg && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl text-[13px] border flex items-center gap-2 ${
              statusMsg.type === 'ok'
                ? 'bg-[#F3ECE2] border-[#DDD3C5] text-[#1C1917]'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {statusMsg.type === 'ok' && <Check className="w-4 h-4 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Navigation tabs */}
        <div className="flex items-center justify-between border-b border-[#EAE3D9] pb-3 mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setTab('prendas')}
              className={`text-[13.5px] pb-1 cursor-pointer ${
                tab === 'prendas'
                  ? 'font-semibold text-[#1C1917] border-b-2 border-[#1C1917]'
                  : 'text-[#6E655F] hover:text-[#1C1917]'
              }`}
            >
              Prendas ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('portada')}
              className={`text-[13.5px] pb-1 cursor-pointer ${
                tab === 'portada'
                  ? 'font-semibold text-[#1C1917] border-b-2 border-[#1C1917]'
                  : 'text-[#6E655F] hover:text-[#1C1917]'
              }`}
            >
              Portada y WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setTab('pedidos')}
              className={`text-[13.5px] pb-1 cursor-pointer ${
                tab === 'pedidos'
                  ? 'font-semibold text-[#1C1917] border-b-2 border-[#1C1917]'
                  : 'text-[#6E655F] hover:text-[#1C1917]'
              }`}
            >
              Pedidos
            </button>
          </div>

          {tab === 'prendas' && (
            <button
              type="button"
              onClick={() => setEditingForm({ ...EMPTY_FORM })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nueva prenda
            </button>
          )}
        </div>

        <input
          ref={quickFileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={onQuickFileSelected}
        />

        {tab === 'prendas' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-xl border border-[#E8DFD3] bg-[#FBF8F3] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[3/4] bg-[#F3ECE2]">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-medium bg-[#FBF8F3]/90 text-[#1C1917] border border-[#E8DFD3]">
                    {product.isDemo ? 'Demo' : 'Foto real'}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#6E655F]">
                      {product.category}
                    </p>
                    <h3 className="text-[14.5px] font-medium text-[#1C1917] mt-0.5">
                      {product.name}
                    </h3>
                    <p className="text-[13.5px] font-semibold text-[#1C1917] mt-0.5">
                      {formatCop(product.priceCop)}
                    </p>
                    <p className="text-[11.5px] text-[#6E655F] mt-0.5">
                      Tallas: {product.sizes.join(', ')}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EAE3D9] flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleQuickReplacePhoto(product.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[12px] font-medium hover:bg-[#332E2A] cursor-pointer disabled:opacity-60"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {busyId === product.id ? 'Subiendo...' : 'Cambiar foto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      aria-label={`Editar ${product.name}`}
                      className="p-2 rounded-lg border border-[#DDD3C5] text-[#1C1917] hover:border-[#1C1917] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product)}
                      aria-label={`Eliminar ${product.name}`}
                      className="p-2 rounded-lg border border-[#DDD3C5] text-[#6E655F] hover:text-red-700 hover:border-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'portada' && (
          <div className="max-w-2xl bg-[#F3ECE2]/50 border border-[#E8DFD3] rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#1C1917]">
                Banner principal («Viste tu esencia»)
              </h2>
              <p className="text-[13px] text-[#6E655F] mt-1">
                Sube aquí la fotografía editorial horizontal de la propietaria para
                reemplazar la imagen de demostración de la portada.
              </p>

              <div className="mt-4 rounded-xl overflow-hidden bg-[#F3ECE2] aspect-[16/9] max-h-64 border border-[#E8DFD3]">
                <img
                  src={heroInput}
                  alt="Vista previa portada"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <label className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                {savingSettings ? 'Subiendo...' : 'Subir nueva foto de portada a R2'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={handleHeroUpload}
                  disabled={savingSettings}
                />
              </label>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="pt-6 border-t border-[#E8DFD3] space-y-4"
            >
              <div>
                <label className="block text-[11px] tracking-[0.18em] uppercase text-[#6E655F] mb-1.5">
                  Número de WhatsApp para pedidos (con código de país, ej: 573001234567)
                </label>
                <input
                  type="text"
                  value={waInput}
                  onChange={(e) => setWaInput(e.target.value)}
                  placeholder="573001234567"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[14px] focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] cursor-pointer disabled:opacity-60"
              >
                Guardar configuración
              </button>
            </form>
          </div>
        )}

        {tab === 'pedidos' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-[#E8DFD3] bg-[#F3ECE2]/40">
                <p className="font-serif text-2xl text-[#1C1917]">
                  Aún no hay pedidos registrados
                </p>
                <p className="text-[13px] text-[#6E655F] mt-1">
                  Cuando los clientes confirmen su bolsa, los pedidos aparecerán aquí.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-xl border border-[#E8DFD3] bg-[#FBF8F3] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-[#6E655F]">
                        {order.id}
                      </span>
                      <span className="text-xs text-[#6E655F]">· {order.createdAt}</span>
                    </div>
                    <p className="text-[14px] font-medium text-[#1C1917] mt-1">
                      {order.customerName}
                      {order.customerPhone ? ` · ${order.customerPhone}` : ''}
                    </p>
                    <p className="text-[13px] text-[#1C1917] mt-0.5">
                      {order.items
                        .map((i) => `${i.name} (${i.size}) x${i.quantity}`)
                        .join(', ')}
                    </p>
                    {order.shipping && (
                      <p className="text-[12px] text-[#6E655F] mt-1">
                        {order.shipping.address} · Barrio {order.shipping.neighborhood} ·{' '}
                        {order.shipping.city}, {order.shipping.department}
                      </p>
                    )}
                    <p className="text-[13.5px] font-semibold text-[#1C1917] mt-1">
                      Total: {formatCop(order.subtotalCop)}
                    </p>
                  </div>

                  <select
                    value={order.status}
                    onChange={async (e) => {
                      const next = e.target.value;
                      await updateOrderStatusApi(token, order.id, next);
                      setOrders((prev) =>
                        prev.map((o) => (o.id === order.id ? { ...o, status: next } : o))
                      );
                    }}
                    className="px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13px]"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="enviado">Enviado</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Modal crear / editar prenda */}
      {editingForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1C1917]/35 backdrop-blur-[1px]"
            onClick={() => setEditingForm(null)}
          />
          <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FBF8F3] rounded-2xl border border-[#E8DFD3] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D9]">
              <h2 className="font-serif text-2xl text-[#1C1917]">
                {editingForm.id ? 'Editar prenda' : 'Nueva prenda'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="p-1.5 text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                  Fotografía de la prenda
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden bg-[#F3ECE2] border border-[#E8DFD3] shrink-0">
                    {editingForm.imageUrl ? (
                      <img
                        src={editingForm.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : null}
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DDD3C5] text-[13px] font-medium hover:border-[#1C1917] cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    {uploadingFormImg ? 'Subiendo a R2...' : 'Subir foto desde dispositivo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={handleFormImageUpload}
                      disabled={uploadingFormImg}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={editingForm.name}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                    Categoría
                  </label>
                  <select
                    value={editingForm.category}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        category: e.target.value as Category,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                    Precio (COP)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingForm.priceCop}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, priceCop: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                    Tallas (separadas por coma)
                  </label>
                  <input
                    type="text"
                    value={editingForm.sizesText}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, sizesText: e.target.value })
                    }
                    placeholder="S, M, L"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  value={editingForm.description}
                  onChange={(e) =>
                    setEditingForm({ ...editingForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#6E655F] mb-1">
                  Material / Tela
                </label>
                <input
                  type="text"
                  value={editingForm.fabric}
                  onChange={(e) =>
                    setEditingForm({ ...editingForm, fabric: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD3C5] bg-[#FBF8F3] text-[13.5px]"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingForm.isNewArrival}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        isNewArrival: e.target.checked,
                      })
                    }
                  />
                  Mostrar en «Recién llegados»
                </label>
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingForm.isDemo}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, isDemo: e.target.checked })
                    }
                  />
                  Etiqueta Demo
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingForm(null)}
                  className="px-4 py-2.5 rounded-lg border border-[#DDD3C5] text-[13px] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingForm || !editingForm.imageUrl}
                  className="px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] cursor-pointer disabled:opacity-60"
                >
                  {savingForm ? 'Guardando...' : 'Guardar prenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
