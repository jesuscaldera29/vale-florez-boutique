import { Menu, ShoppingBag } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenMenu: () => void;
  onOpenBag: () => void;
  onGoHome: () => void;
}

export function Header({ bagCount, onOpenMenu, onOpenBag, onGoHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FBF8F3]/95 backdrop-blur-sm border-b border-[#EAE3D9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menú"
          className="p-2 -ml-2 rounded-full text-[#1C1917] hover:bg-[#F3ECE2] active:scale-90 transition-all duration-200 cursor-pointer"
        >
          <Menu className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="flex flex-col items-center text-center cursor-pointer active:scale-[0.97] transition-transform duration-200 group"
        >
          <span className="font-serif text-[26px] sm:text-[28px] font-medium tracking-tight text-[#1C1917] leading-none">
            Vale Florez
          </span>
          <span className="text-[8.5px] sm:text-[9px] tracking-[0.38em] uppercase text-[#6E655F] mt-1 font-medium">
            BOUTIQUE
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenBag}
          aria-label="Abrir bolsa de compras"
          className="relative p-2 -mr-2 rounded-full text-[#1C1917] hover:bg-[#F3ECE2] active:scale-90 transition-all duration-200 cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
          {bagCount > 0 && (
            <span className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#1C1917] text-[#FBF8F3] text-[10px] font-medium flex items-center justify-center leading-none">
              {bagCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
