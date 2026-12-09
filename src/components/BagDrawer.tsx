import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { COLOMBIA_DEPARTMENTS } from '../data/colombia';
import { BagItem, Product, ShippingDetails } from '../types';
import { formatCop } from '../utils/format';
import { submitOrder } from '../utils/api';

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  products: Product[];
  whatsappNumber?: string;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearBag: () => void;
  onExplore: () => void;
}

const SHIPPING_STORAGE_KEY = 'vf_boutique_shipping_v1';

const EMPTY_SHIPPING: ShippingDetails = {
  firstName: '',
  lastName: '',
  phone: '',
  department: 'Antioquia',
  city: '',
  neighborhood: '',
  address: '',
};

export function BagDrawer({
  isOpen,
  items,
  products,
  whatsappNumber = '',
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onExplore,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'done'>('bag');
  const [shipping, setShipping] = useState<ShippingDetails>(() => {
    try {
      const raw = localStorage.getItem(SHIPPING_STORAGE_KEY);
      return raw ? { ...EMPTY_SHIPPING, ...(JSON.parse(raw) as ShippingDetails) } : EMPTY_SHIPPING;
    } catch {
      return EMPTY_SHIPPING;
    }
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(shipping));
    } catch {
      // Ignore storage errors
    }
  }, [shipping]);

  useEffect(() => {
    if (!isOpen && step === 'done') {
      setStep('bag');
    }
  }, [isOpen, step]);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((entry): entry is BagItem & { product: Product } => Boolean(entry.product));

  const totalUnits = detailedItems.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.priceCop * entry.quantity,
    0
  );

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (
      !shipping.firstName.trim() ||
      !shipping.lastName.trim() ||
      !shipping.phone.trim() ||
      !shipping.department.trim() ||
      !shipping.city.trim() ||
      !shipping.neighborhood.trim() ||
      !shipping.address.trim()
    ) {
      setFormError('Por favor completa todos los datos de envío.');
      return;
    }

    const cleanShipping: ShippingDetails = {
      firstName: shipping.firstName.trim(),
      lastName: shipping.lastName.trim(),
      phone: shipping.phone.trim(),
      department: shipping.department.trim(),
      city: shipping.city.trim(),
      neighborhood: shipping.neighborhood.trim(),
      address: shipping.address.trim(),
    };

    void submitOrder({
      shipping: cleanShipping,
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        size: entry.size,
        quantity: entry.quantity,
        priceCop: entry.product.priceCop,
      })),
      subtotalCop: subtotal,
    });

    const lines = detailedItems.map(
      (entry) =>
        `• ${entry.product.name} (Talla ${entry.size}) x${entry.quantity} — ${formatCop(
          entry.product.priceCop * entry.quantity
        )}`
    );

    const messageText = [
      'Hola Vale Florez Boutique, quiero confirmar mi pedido:',
      '',
      ...lines,
      '',
      `Subtotal: ${formatCop(subtotal)}`,
      '',
      'Datos de envío:',
      `• Nombre: ${cleanShipping.firstName} ${cleanShipping.lastName}`,
      `• Celular/WhatsApp: ${cleanShipping.phone}`,
      `• Departamento: ${cleanShipping.department}`,
      `• Ciudad: ${cleanShipping.city}`,
      `• Barrio: ${cleanShipping.neighborhood}`,
      `• Dirección: ${cleanShipping.address}`,
    ].join('\n');

    const cleanPhone = whatsappNumber.replace(/[^\d]/g, '');
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
      : `https://wa.me/?text=${encodeURIComponent(messageText)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    onClearBag();
    setStep('done');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1C1917]/30 backdrop-blur-[1.5px] animate-vf-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-[420px] bg-[#FBF8F3] h-full flex flex-col border-l border-[#EAE3D9] shadow-xl animate-vf-drawer-right">
        <div className="px-6 py-5 border-b border-[#EAE3D9] flex items-center justify-between">
          <div>
            {step === 'checkout' ? (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a tu bolsa
              </button>
            ) : (
              <>
                <h2 className="font-serif text-2xl text-[#1C1917] leading-none">
                  {step === 'done' ? 'Pedido registrado' : 'Tu bolsa'}
                </h2>
                <p className="text-[11px] text-[#6E655F] mt-1">
                  {step === 'done'
                    ? 'Gracias por elegir Vale Florez Boutique'
                    : detailedItems.length === 0
                    ? 'Aún no has agregado prendas'
                    : `${totalUnits} prenda(s) seleccionadas`}
                </p>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="p-2 -mr-2 text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'done' ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-vf-fade-up">
              <div className="w-12 h-12 rounded-full bg-[#F3ECE2] flex items-center justify-center text-[#1C1917] mb-4">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.6} />
              </div>
              <p className="font-serif text-2xl text-[#1C1917]">
                ¡Tu pedido está listo!
              </p>
              <p className="text-[13px] text-[#6E655F] mt-2 max-w-[260px] leading-relaxed">
                Registramos tus datos de envío y abrimos WhatsApp con el resumen completo
                para finalizar la entrega.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] active:scale-[0.97] transition-all cursor-pointer"
              >
                Seguir explorando
              </button>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-[#F3ECE2] flex items-center justify-center text-[#6E655F] mb-4">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <p className="font-serif text-xl text-[#1C1917]">Tu bolsa está vacía</p>
              <p className="text-[13px] text-[#6E655F] mt-1.5 max-w-[220px]">
                Explora nuestra colección y guarda tus prendas favoritas.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExplore();
                }}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] active:scale-[0.97] transition-all cursor-pointer"
              >
                Explorar colección
              </button>
            </div>
          ) : step === 'bag' ? (
            <ul className="space-y-5 animate-vf-fade-up">
              {detailedItems.map((entry) => (
                <li
                  key={`${entry.productId}-${entry.size}`}
                  className="flex gap-4 pb-5 border-b border-[#EAE3D9] last:border-b-0"
                >
                  <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden bg-[#F3ECE2] shrink-0">
                    <img
                      src={entry.product.imageUrl}
                      alt={entry.product.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[14px] font-medium text-[#1C1917] truncate">
                          {entry.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.productId, entry.size)}
                          aria-label={`Eliminar ${entry.product.name}`}
                          className="text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="text-[12px] text-[#6E655F] mt-0.5">
                        Talla {entry.size}
                      </p>
                      <p className="text-[13.5px] font-semibold text-[#1C1917] mt-1">
                        {formatCop(entry.product.priceCop)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <div className="inline-flex items-center border border-[#DDD3C5] rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.productId, entry.size, -1)}
                          aria-label="Disminuir cantidad"
                          className="p-1.5 text-[#1C1917] hover:bg-[#F3ECE2] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-[12.5px] font-medium text-[#1C1917]">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.productId, entry.size, 1)}
                          aria-label="Aumentar cantidad"
                          className="p-1.5 text-[#1C1917] hover:bg-[#F3ECE2] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <form
              id="checkout-shipping-form"
              onSubmit={handleConfirmOrder}
              className="space-y-3.5 animate-vf-fade-up"
            >
              <div>
                <h3 className="font-serif text-xl text-[#1C1917]">Datos de envío</h3>
                <p className="text-[11.5px] text-[#6E655F] mt-0.5">
                  Completa tus datos para coordinar la entrega en Colombia.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                    Nombres
                  </label>
                  <input
                    type="text"
                    required
                    value={shipping.firstName}
                    onChange={(e) =>
                      setShipping({ ...shipping, firstName: e.target.value })
                    }
                    placeholder="Ej: Valentina"
                    className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                    Apellidos
                  </label>
                  <input
                    type="text"
                    required
                    value={shipping.lastName}
                    onChange={(e) =>
                      setShipping({ ...shipping, lastName: e.target.value })
                    }
                    placeholder="Ej: Flórez Gómez"
                    className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                  Número de celular o WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping({ ...shipping, phone: e.target.value })
                  }
                  placeholder="Ej: 300 123 4567"
                  className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                    Departamento
                  </label>
                  <select
                    required
                    value={shipping.department}
                    onChange={(e) =>
                      setShipping({ ...shipping, department: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                  >
                    {COLOMBIA_DEPARTMENTS.map((dep) => (
                      <option key={dep} value={dep}>
                        {dep}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                    Ciudad / Municipio
                  </label>
                  <input
                    type="text"
                    required
                    value={shipping.city}
                    onChange={(e) =>
                      setShipping({ ...shipping, city: e.target.value })
                    }
                    placeholder="Ej: Medellín"
                    className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                  Barrio
                </label>
                <input
                  type="text"
                  required
                  value={shipping.neighborhood}
                  onChange={(e) =>
                    setShipping({ ...shipping, neighborhood: e.target.value })
                  }
                  placeholder="Ej: El Poblado"
                  className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#6E655F] mb-1">
                  Dirección exacta
                </label>
                <input
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) =>
                    setShipping({ ...shipping, address: e.target.value })
                  }
                  placeholder="Ej: Cra 43A # 10 - 25, Apto 402"
                  className="w-full px-3 py-2 rounded-lg bg-[#FBF8F3] border border-[#DDD3C5] text-[13.5px] focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              {formError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {detailedItems.length > 0 && step !== 'done' && (
          <div className="p-6 border-t border-[#EAE3D9] bg-[#FBF8F3]">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#6E655F]">
                Subtotal ({totalUnits} {totalUnits === 1 ? 'prenda' : 'prendas'})
              </span>
              <span className="text-base font-semibold text-[#1C1917]">
                {formatCop(subtotal)}
              </span>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 w-full py-3.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13.5px] font-medium tracking-wide hover:bg-[#332E2A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                Continuar con datos de compra
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-shipping-form"
                className="mt-4 w-full py-3.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13.5px] font-medium tracking-wide hover:bg-[#332E2A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                Confirmar pedido por WhatsApp
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
