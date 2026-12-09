import { X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { Category, NavTab } from '../types';

interface MenuDrawerProps {
  isOpen: boolean;
  hasDemoItems: boolean;
  onClose: () => void;
  onNavigate: (tab: NavTab, category?: Category | 'Todas') => void;
  onOpenAdmin: () => void;
}

export function MenuDrawer({
  isOpen,
  hasDemoItems,
  onClose,
  onNavigate,
  onOpenAdmin,
}: MenuDrawerProps) {
  if (!isOpen) return null;

  const handleLink = (tab: NavTab, category?: Category | 'Todas') => {
    onNavigate(tab, category);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-[#1C1917]/30 backdrop-blur-[1.5px] animate-vf-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-80 max-w-[85vw] bg-[#FBF8F3] h-full flex flex-col justify-between border-r border-[#EAE3D9] shadow-xl animate-vf-drawer-left">
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center justify-between pb-5 border-b border-[#EAE3D9]">
            <div>
              <p className="font-serif text-2xl text-[#1C1917] leading-none">Vale Florez</p>
              <p className="text-[8.5px] tracking-[0.35em] uppercase text-[#6E655F] mt-1">
                BOUTIQUE
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú"
              className="p-2 -mr-2 text-[#6E655F] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          <nav className="mt-6 space-y-1">
            <button
              type="button"
              onClick={() => handleLink('inicio', 'Todas')}
              className="w-full text-left py-2.5 text-[15px] font-medium text-[#1C1917] hover:text-[#6E655F] transition-colors cursor-pointer"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => handleLink('catalogo', 'Todas')}
              className="w-full text-left py-2.5 text-[15px] font-medium text-[#1C1917] hover:text-[#6E655F] transition-colors cursor-pointer"
            >
              Catálogo completo
            </button>
            <button
              type="button"
              onClick={() => handleLink('favoritos')}
              className="w-full text-left py-2.5 text-[15px] font-medium text-[#1C1917] hover:text-[#6E655F] transition-colors cursor-pointer"
            >
              Favoritos
            </button>
            <button
              type="button"
              onClick={() => handleLink('bolsa')}
              className="w-full text-left py-2.5 text-[15px] font-medium text-[#1C1917] hover:text-[#6E655F] transition-colors cursor-pointer"
            >
              Bolsa de compras
            </button>
          </nav>

          <div className="mt-7 pt-6 border-t border-[#EAE3D9]">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#6E655F] mb-3">
              Categorías
            </p>
            <div className="space-y-1">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleLink('catalogo', category)}
                  className="w-full text-left py-2 text-[14px] text-[#1C1917] hover:text-[#6E655F] transition-colors cursor-pointer"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {hasDemoItems && (
            <div className="mt-8 p-4 rounded-xl bg-[#F3ECE2] border border-[#E8DFD3]">
              <p className="text-[11px] tracking-[0.15em] uppercase font-medium text-[#1C1917]">
                Catálogo de demostración
              </p>
              <p className="text-xs text-[#6E655F] mt-1.5 leading-relaxed">
                Prendas y fotografías editoriales de muestra para presentación visual.
                Puedes sustituirlas desde el panel administrativo.
              </p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#EAE3D9] space-y-2">
          <p className="font-serif italic text-sm text-[#6E655F]">
            «Tu estilo, tu esencia, tu mejor versión»
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
            className="text-[11.5px] text-[#6E655F] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
          >
            Panel administrativo
          </button>
        </div>
      </aside>
    </div>
  );
}
