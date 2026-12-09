import { useState } from 'react';
import { Check, ChevronDown, Heart, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';
import { formatCop, formatSizesLabel } from '../utils/format';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  index?: number;
  onToggleFavorite: (productId: string) => void;
  onAddToBag: (productId: string, size: string) => void;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  isFavorite,
  index = 0,
  onToggleFavorite,
  onAddToBag,
  onSelect,
}: ProductCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [heartPulse, setHeartPulse] = useState(false);
  const [pickingSize, setPickingSize] = useState(false);
  const [addedSize, setAddedSize] = useState<string | null>(null);
  const [specsOpen, setSpecsOpen] = useState(false);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPulse(true);
    onToggleFavorite(product.id);
    setTimeout(() => setHeartPulse(false), 380);
  };

  const handleBagButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.sizes.length <= 1) {
      const size = product.sizes[0] ?? 'Única';
      onAddToBag(product.id, size);
      setAddedSize(size);
      setTimeout(() => setAddedSize(null), 1600);
      return;
    }
    setPickingSize((prev) => !prev);
  };

  const handleChooseSize = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    onAddToBag(product.id, size);
    setPickingSize(false);
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1600);
  };

  return (
    <article
      className="group flex flex-col justify-between animate-vf-fade-up"
      style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
    >
      <div>
        <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#F3ECE2] transition-all duration-300 group-hover:shadow-[0_14px_30px_-16px_rgba(28,25,23,0.22)]">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="block w-full h-full cursor-pointer focus:outline-none active:scale-[0.985] transition-transform duration-200"
            aria-label={`Ver detalles de ${product.name}`}
          >
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.035] ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={handleHeartClick}
            aria-label={
              isFavorite
                ? `Quitar ${product.name} de favoritos`
                : `Guardar ${product.name} en favoritos`
            }
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full backdrop-blur-xs flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
              isFavorite
                ? 'bg-[#FBF8F3]/95 shadow-xs'
                : 'bg-[#FBF8F3]/80 hover:bg-[#FBF8F3]'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-colors duration-200 ${
                heartPulse ? 'animate-vf-heart' : ''
              } ${
                isFavorite ? 'fill-[#C99E9A] text-[#C99E9A]' : 'text-[#1C1917]'
              }`}
              strokeWidth={1.6}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-2.5 w-full text-left cursor-pointer focus:outline-none active:opacity-75 transition-opacity"
        >
          <h3 className="text-[13.5px] sm:text-[14px] font-medium text-[#1C1917] leading-snug group-hover:text-[#4A423C] transition-colors">
            {product.name}
          </h3>
          <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#1C1917] mt-0.5">
            {formatCop(product.priceCop)}
          </p>
          <p className="text-[11px] sm:text-[11.5px] text-[#6E655F] mt-0.5">
            {formatSizesLabel(product.sizes)}
          </p>
        </button>
      </div>

      <div className="mt-2.5 space-y-2">
        {pickingSize ? (
          <div className="p-2.5 rounded-lg bg-[#F3ECE2]/85 border border-[#E2D8CA] animate-vf-fade-up">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#1C1917]">
                Elige tu talla
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPickingSize(false);
                }}
                aria-label="Cancelar selección de talla"
                className="p-0.5 text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => handleChooseSize(e, size)}
                  className="flex-1 min-w-[36px] py-1.5 px-2 rounded-md bg-[#FBF8F3] border border-[#D8CEBF] text-[11.5px] font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF8F3] hover:border-[#1C1917] active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleBagButtonClick}
            className={`w-full py-2 px-3 rounded-lg text-[12px] font-medium tracking-wide border transition-all duration-200 active:scale-[0.97] cursor-pointer flex items-center justify-center gap-1.5 ${
              addedSize
                ? 'bg-[#1C1917] text-[#FBF8F3] border-[#1C1917]'
                : 'bg-transparent text-[#1C1917] border-[#1C1917]/30 hover:bg-[#1C1917] hover:text-[#FBF8F3] hover:border-[#1C1917]'
            }`}
          >
            {addedSize ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                Talla {addedSize} agregada
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                Agregar a la bolsa
              </>
            )}
          </button>
        )}

        <div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSpecsOpen((prev) => !prev);
            }}
            aria-expanded={specsOpen}
            className="w-full py-1 px-1 flex items-center justify-between text-[11.5px] text-[#6E655F] hover:text-[#1C1917] transition-colors cursor-pointer"
          >
            <span>Especificaciones</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                specsOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.6}
            />
          </button>

          {specsOpen && (
            <div className="mt-1 p-2.5 rounded-lg bg-[#F3ECE2]/60 border border-[#E8DFD3] text-[11px] text-[#6E655F] space-y-1.5 leading-relaxed animate-vf-fade-up">
              <p>
                <span className="font-medium text-[#1C1917]">Categoría:</span>{' '}
                {product.category}
              </p>
              {product.fabric && (
                <p>
                  <span className="font-medium text-[#1C1917]">Material:</span>{' '}
                  {product.fabric}
                </p>
              )}
              {product.description && (
                <p className="text-[#6E655F]">{product.description}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
