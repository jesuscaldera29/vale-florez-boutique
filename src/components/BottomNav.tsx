import { Home, LayoutGrid, Heart, ShoppingBag } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  favoritesCount: number;
  bagCount: number;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNav({
  activeTab,
  favoritesCount,
  bagCount,
  onSelectTab,
}: BottomNavProps) {
  const items: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'inicio', label: 'Inicio', icon: Home },
    { id: 'catalogo', label: 'Catálogo', icon: LayoutGrid },
    { id: 'favoritos', label: 'Favoritos', icon: Heart, badge: favoritesCount },
    { id: 'bolsa', label: 'Bolsa', icon: ShoppingBag, badge: bagCount },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-30 bg-[#FBF8F3]/95 backdrop-blur-md border-t border-[#EAE3D9]"
    >
      <div className="max-w-md mx-auto h-16 px-4 grid grid-cols-4 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 transition-all duration-200 active:scale-90 cursor-pointer ${
                isActive ? 'text-[#1C1917]' : 'text-[#6E655F] hover:text-[#1C1917]'
              }`}
            >
              <span
                className={`absolute top-0 w-5 h-[2px] rounded-full bg-[#1C1917] transition-all duration-200 ${
                  isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                }`}
              />
              <div className="relative">
                <Icon
                  className={`w-[19px] h-[19px] transition-transform duration-200 ${
                    isActive ? '-translate-y-0.5' : ''
                  }`}
                  strokeWidth={isActive ? 2 : 1.5}
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#1C1917] text-[#FBF8F3] text-[9.5px] font-medium flex items-center justify-center leading-none transition-transform duration-200">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] leading-none transition-colors duration-200 ${
                  isActive ? 'font-semibold' : 'font-normal'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
