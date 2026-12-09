import { useState } from 'react';
import { Check, Heart, ShoppingBag } from 'lucide-react';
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
  const [justAdded, setJustAdded] = useState(false);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPulse(true);
    onToggleFavorite(product.id);
    setTimeout(() => setHeartPulse(false), 380);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes[0] ?? 'Única';
    onAddToBag(product.id, defaultSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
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

      <button
        type="button"
        onClick={handleQuickAdd}
        className={`mt-3 w-full py-2 px-3 rounded-lg text-[12px] font-medium tracking-wide border transition-all duration-200 active:scale-[0.97] cursor-pointer flex items-center justify-center gap-1.5 ${
          justAdded
            ? 'bg-[#1C1917] text-[#FBF8F3] border-[#1C1917]'
            : 'bg-transparent text-[#1C1917] border-[#1C1917]/30 hover:bg-[#1C1917] hover:text-[#FBF8F3] hover:border-[#1C1917]'
        }`}
      >
        {justAdded ? (
          <>
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
            Agregado
          </>
        ) : (
          <>
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
            Agregar a la bolsa
          </>
        )}
      </button>
    </article>
  );
}
