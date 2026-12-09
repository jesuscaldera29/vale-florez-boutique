import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { BagItem, Product } from '../types';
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
  onExplore: () => void;
}

export function BagDrawer({
  isOpen,
  items,
  products,
  whatsappNumber = '',
  onClose,
  onUpdateQty,
  onRemoveItem,
  onExplore,
}: BagDrawerProps) {
  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((entry): entry is BagItem & { product: Product } => Boolean(entry.product));

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.priceCop * entry.quantity,
    0
  );

  const handleRequestOrder = () => {
    void submitOrder({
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
    const message = encodeURIComponent(
      `Hola Vale Florez Boutique, me gustaría confirmar mi pedido:\n\n${lines.join(
        '\n'
      )}\n\nSubtotal: ${formatCop(subtotal)}`
    );
    const cleanPhone = whatsappNumber.replace(/[^\d]/g, '');
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${message}`
      : `https://wa.me/?text=${message}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1C1917]/30 backdrop-blur-[1.5px] animate-vf-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-96 max-w-[92vw] bg-[#FBF8F3] h-full flex flex-col border-l border-[#EAE3D9] shadow-xl animate-vf-drawer-right">
        <div className="px-6 py-5 border-b border-[#EAE3D9] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#1C1917] leading-none">Tu bolsa</h2>
            <p className="text-[11px] text-[#6E655F] mt-1">
              {detailedItems.length === 0
                ? 'Aún no has agregado prendas'
                : `${detailedItems.reduce((acc, i) => acc + i.quantity, 0)} prenda(s) seleccionadas`}
            </p>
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
          {detailedItems.length === 0 ? (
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
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] transition-colors cursor-pointer"
              >
                Explorar colección
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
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
                      <p className="text-[12px] text-[#6E655F] mt-0.5">Talla {entry.size}</p>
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
          )}
        </div>

        {detailedItems.length > 0 && (
          <div className="p-6 border-t border-[#EAE3D9] bg-[#FBF8F3]">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#6E655F]">Subtotal</span>
              <span className="text-base font-semibold text-[#1C1917]">
                {formatCop(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#6E655F] mt-1">
              Envío y confirmación coordinados al finalizar el pedido.
            </p>
            <button
              type="button"
              onClick={handleRequestOrder}
              className="mt-4 w-full py-3.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13.5px] font-medium tracking-wide hover:bg-[#332E2A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              Confirmar pedido por WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
