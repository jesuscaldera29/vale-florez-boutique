import { useEffect, useState } from 'react';
import { Heart, X } from 'lucide-react';
import { Product } from '../types';
import { formatCop } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToBag: (productId: string, size: string) => void;
}

export function ProductModal({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToBag,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? '');
      setAddedFeedback(false);
    }
  }, [product]);

  if (!product) return null;

  const handleAdd = () => {
    if (!selectedSize) return;
    onAddToBag(product.id, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-[#1C1917]/35 backdrop-blur-[1.5px] animate-vf-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FBF8F3] rounded-t-2xl sm:rounded-2xl border border-[#EAE3D9] shadow-2xl animate-vf-modal">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle de prenda"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#FBF8F3]/90 border border-[#EAE3D9] flex items-center justify-center text-[#1C1917] hover:bg-[#F3ECE2] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.6} />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="aspect-[3/4] bg-[#F3ECE2] overflow-hidden sm:rounded-l-2xl">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] tracking-[0.22em] uppercase text-[#6E655F]">
                  {product.category}
                </span>
                {product.isDemo && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3ECE2] text-[#6E655F] border border-[#E8DFD3]">
                    Demo
                  </span>
                )}
              </div>

              <h2 className="font-serif text-3xl text-[#1C1917] mt-1.5 leading-tight">
                {product.name}
              </h2>

              <p className="text-lg font-semibold text-[#1C1917] mt-2">
                {formatCop(product.priceCop)}
              </p>

              <p className="text-[13.5px] text-[#6E655F] leading-relaxed mt-4">
                {product.description}
              </p>

              <p className="text-[12px] text-[#6E655F] mt-3">
                <span className="font-medium text-[#1C1917]">Material:</span> {product.fabric}
              </p>

              <div className="mt-6">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#6E655F] mb-2.5">
                  Seleccionar talla
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1C1917] text-[#FBF8F3] border-[#1C1917]'
                            : 'bg-transparent text-[#1C1917] border-[#DDD3C5] hover:border-[#1C1917]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-3.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13.5px] font-medium tracking-wide hover:bg-[#332E2A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                {addedFeedback ? '✓ Agregado a tu bolsa' : 'Agregar a la bolsa'}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                className="w-full py-3 rounded-lg border border-[#DDD3C5] text-[#1C1917] text-[13px] font-medium flex items-center justify-center gap-2 hover:border-[#1C1917] hover:bg-[#F3ECE2]/50 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite ? 'fill-[#C99E9A] text-[#C99E9A]' : 'text-[#1C1917]'
                  }`}
                  strokeWidth={1.6}
                />
                {isFavorite ? 'Guardado en favoritos' : 'Guardar en favoritos'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
