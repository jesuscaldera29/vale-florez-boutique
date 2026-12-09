import { Heart } from 'lucide-react';
import { Product } from '../types';
import { formatCop, formatSizesLabel } from '../utils/format';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#F3ECE2]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block w-full h-full cursor-pointer focus:outline-none"
          aria-label={`Ver detalles de ${product.name}`}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-label={
            isFavorite
              ? `Quitar ${product.name} de favoritos`
              : `Guardar ${product.name} en favoritos`
          }
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FBF8F3]/85 backdrop-blur-xs flex items-center justify-center text-[#1C1917] hover:bg-[#FBF8F3] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite ? 'fill-[#C99E9A] text-[#C99E9A]' : 'text-[#1C1917]'
            }`}
            strokeWidth={1.6}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(product)}
        className="mt-2.5 text-left cursor-pointer focus:outline-none"
      >
        <h3 className="text-[13.5px] sm:text-[14px] font-medium text-[#1C1917] leading-snug">
          {product.name}
        </h3>
        <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#1C1917] mt-0.5">
          {formatCop(product.priceCop)}
        </p>
        <p className="text-[11px] sm:text-[11.5px] text-[#6E655F] mt-0.5">
          {formatSizesLabel(product.sizes)}
        </p>
      </button>
    </article>
  );
}
