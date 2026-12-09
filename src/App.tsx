import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Heart } from 'lucide-react';
import { CATEGORIES, DEMO_PRODUCTS, HERO_BANNER_IMAGE } from './data/catalog';
import { BagItem, Category, NavTab, Product } from './types';
import { fetchCatalog } from './utils/api';
import { Header } from './components/Header';
import { MenuDrawer } from './components/MenuDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { BagDrawer } from './components/BagDrawer';
import { BottomNav } from './components/BottomNav';
import { AdminPanel } from './components/AdminPanel';

const FAVORITES_KEY = 'vf_boutique_favorites_v1';
const BAG_KEY = 'vf_boutique_bag_v1';

export function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return (
      window.location.pathname === '/admin' || window.location.hash === '#admin'
    );
  });
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [heroImageUrl, setHeroImageUrl] = useState<string>(HERO_BANNER_IMAGE);
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  const [dbConfigured, setDbConfigured] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<NavTab>('inicio');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Todas'>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [toast, setToast] = useState<{ text: string; actionLabel?: string } | null>(
    null
  );

  const showToast = useCallback((text: string, actionLabel?: string) => {
    setToast({ text, actionLabel });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshCatalog = useCallback(async () => {
    const data = await fetchCatalog();
    if (data && data.configured) {
      setDbConfigured(true);
      if (data.products.length > 0) {
        setProducts(data.products);
      }
      if (data.heroImageUrl) {
        setHeroImageUrl(data.heroImageUrl);
      }
      setWhatsappNumber(data.whatsappNumber || '');
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const openAdmin = () => {
    setIsAdminRoute(true);
    window.history.pushState(null, '', '#admin');
    window.scrollTo({ top: 0 });
  };

  const exitAdmin = () => {
    setIsAdminRoute(false);
    if (window.location.pathname === '/admin') {
      window.history.pushState(null, '', '/');
    } else {
      window.history.pushState(null, '', '#');
    }
    window.scrollTo({ top: 0 });
  };

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_KEY);
      return raw ? (JSON.parse(raw) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const toggleFavorite = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      if (product) {
        showToast(
          exists
            ? `«${product.name}» quitado de favoritos`
            : `«${product.name}» guardado en favoritos`
        );
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const addToBag = (productId: string, size: string) => {
    const product = products.find((p) => p.id === productId);
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.size === size
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId, size, quantity: 1 }];
    });
    if (product) {
      showToast(`«${product.name}» (${size}) agregado a tu bolsa`, 'Ver bolsa');
    }
  };

  const updateBagQty = (productId: string, size: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeBagItem = (productId: string, size: string) => {
    setBag((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handleNavigate = (tab: NavTab, category?: Category | 'Todas') => {
    if (tab === 'bolsa') {
      setBagOpen(true);
      return;
    }
    setActiveTab(tab);
    if (category) {
      setSelectedCategory(category);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHomeCategory = (category: Category) => {
    setSelectedCategory((prev) => (prev === category ? 'Todas' : category));
  };

  const homeProducts = useMemo(() => {
    const arrivals = products.filter((p) => p.isNewArrival);
    if (selectedCategory === 'Todas') return arrivals;
    return arrivals.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const catalogProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Todas' || product.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  const hasDemoItems = useMemo(
    () => products.some((p) => p.isDemo),
    [products]
  );

  if (isAdminRoute) {
    return (
      <AdminPanel
        products={products}
        heroImageUrl={heroImageUrl}
        whatsappNumber={whatsappNumber}
        dbConfigured={dbConfigured}
        onRefreshCatalog={refreshCatalog}
        onExitAdmin={exitAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#1C1917] flex flex-col pb-24">
      <Header
        bagCount={bagCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onGoHome={() => handleNavigate('inicio', 'Todas')}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6">
        {activeTab === 'inicio' && (
          <div key="inicio" className="animate-vf-fade-up">
            {/* Hero Banner */}
            <section className="pt-4 sm:pt-6">
              <div className="group w-full rounded-2xl overflow-hidden bg-[#F3ECE2] aspect-[4/3] sm:aspect-[16/9] max-h-[500px] shadow-[0_12px_32px_-20px_rgba(28,25,23,0.18)]">
                <img
                  src={heroImageUrl}
                  alt="Nueva colección Vale Florez Boutique"
                  onLoad={() => setHeroLoaded(true)}
                  className={`w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.02] ${
                    heroLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>

              {/* Editorial Hero Copy */}
              <div className="text-center pt-6 pb-5 sm:pt-8 sm:pb-6">
                <p className="text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#6E655F]">
                  NUEVA COLECCIÓN
                </p>
                <h1 className="font-serif italic text-[32px] sm:text-[42px] font-normal text-[#1C1917] leading-tight mt-1.5">
                  Viste tu esencia
                </h1>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#6E655F] mt-1.5">
                  Descubre prendas para cada ocasión.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('catalogo', 'Todas')}
                  className="mt-5 inline-flex items-center justify-center bg-[#1C1917] text-[#FBF8F3] px-7 py-3 rounded-lg text-[13px] font-medium tracking-wide hover:bg-[#332E2A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer"
                >
                  Explorar colección
                </button>
              </div>

              {/* Horizontal Category Navigation */}
              <div className="border-t border-b border-[#EAE3D9] py-3">
                <div className="flex items-center justify-start sm:justify-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar px-1">
                  {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleSelectHomeCategory(category)}
                        className={`shrink-0 text-[13px] transition-all duration-200 pb-0.5 active:scale-95 cursor-pointer ${
                          isActive
                            ? 'text-[#1C1917] font-medium border-b border-[#1C1917]'
                            : 'text-[#6E655F] hover:text-[#1C1917]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Recién llegados */}
            <section className="pt-8 sm:pt-10 pb-8">
              <div className="flex items-center justify-center relative mb-6 sm:mb-8">
                <h2 className="font-serif italic text-[26px] sm:text-[32px] text-[#1C1917] text-center">
                  Recién llegados
                </h2>
                {selectedCategory !== 'Todas' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('Todas')}
                    className="absolute right-0 text-[12px] text-[#6E655F] underline underline-offset-4 hover:text-[#1C1917] active:scale-95 transition-all cursor-pointer"
                  >
                    Ver todas
                  </button>
                )}
              </div>

              <div
                key={selectedCategory}
                className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
              >
                {homeProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    isFavorite={favorites.includes(product.id)}
                    onToggleFavorite={toggleFavorite}
                    onAddToBag={addToBag}
                    onSelect={setActiveProduct}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'catalogo' && (
          <section key="catalogo" className="pt-6 sm:pt-8 pb-8 animate-vf-fade-up">
            <div className="text-center mb-6">
              <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#6E655F]">
                COLECCIÓN COMPLETA
              </p>
              <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1917] mt-1">
                Catálogo
              </h1>
            </div>

            {/* Search & Horizontal Categories */}
            <div className="max-w-md mx-auto mb-5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6E655F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar vestidos, conjuntos, blusas..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3ECE2]/70 border border-[#E8DFD3] text-[13.5px] text-[#1C1917] placeholder:text-[#6E655F] focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            <div className="border-t border-b border-[#EAE3D9] py-3 mb-8">
              <div className="flex items-center justify-start sm:justify-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar px-1">
                {(['Todas', ...CATEGORIES] as const).map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 text-[13px] transition-colors pb-0.5 cursor-pointer ${
                        isActive
                          ? 'text-[#1C1917] font-medium border-b border-[#1C1917]'
                          : 'text-[#6E655F] hover:text-[#1C1917]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {catalogProducts.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-serif text-2xl text-[#1C1917]">
                  No encontramos prendas con ese filtro
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Todas');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-6 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {catalogProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    isFavorite={favorites.includes(product.id)}
                    onToggleFavorite={toggleFavorite}
                    onAddToBag={addToBag}
                    onSelect={setActiveProduct}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'favoritos' && (
          <section key="favoritos" className="pt-6 sm:pt-8 pb-8 animate-vf-fade-up">
            <div className="text-center mb-8">
              <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#6E655F]">
                TU SELECCIÓN
              </p>
              <h1 className="font-serif italic text-3xl sm:text-4xl text-[#1C1917] mt-1">
                Favoritos
              </h1>
            </div>

            {favoriteProducts.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-[#F3ECE2] flex items-center justify-center text-[#6E655F] mb-4">
                  <Heart className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <p className="font-serif text-2xl text-[#1C1917]">
                  Aún no tienes prendas guardadas
                </p>
                <p className="text-[13.5px] text-[#6E655F] mt-1.5 max-w-xs">
                  Toca el corazón en cualquier prenda para guardarla en tu lista de favoritos.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('catalogo', 'Todas')}
                  className="mt-6 px-6 py-3 rounded-lg bg-[#1C1917] text-[#FBF8F3] text-[13px] font-medium hover:bg-[#332E2A] transition-colors cursor-pointer"
                >
                  Explorar colección
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {favoriteProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    isFavorite={true}
                    onToggleFavorite={toggleFavorite}
                    onAddToBag={addToBag}
                    onSelect={setActiveProduct}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Boutique Editorial Footer */}
        <footer className="mt-8 pt-8 pb-6 border-t border-[#EAE3D9] text-center">
          <p className="font-serif italic text-lg text-[#1C1917]">
            «Tu estilo, tu esencia, tu mejor versión»
          </p>
          <p className="text-[11px] text-[#6E655F] mt-2">
            Vale Florez Boutique
            {hasDemoItems ? ' · Catálogo inicial de demostración' : ''}
          </p>
        </footer>
      </main>

      <BottomNav
        activeTab={bagOpen ? 'bolsa' : activeTab}
        favoritesCount={favorites.length}
        bagCount={bagCount}
        onSelectTab={(tab) => handleNavigate(tab)}
      />

      {toast && (
        <div className="fixed bottom-20 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#1C1917] text-[#FBF8F3] text-[12.5px] shadow-lg animate-vf-toast">
            <span>{toast.text}</span>
            {toast.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setBagOpen(true);
                }}
                className="underline underline-offset-4 font-medium text-[#E7D8D3] hover:text-white cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}

      <MenuDrawer
        isOpen={menuOpen}
        hasDemoItems={hasDemoItems}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
        onOpenAdmin={openAdmin}
      />

      <ProductModal
        product={activeProduct}
        isFavorite={activeProduct ? favorites.includes(activeProduct.id) : false}
        onClose={() => setActiveProduct(null)}
        onToggleFavorite={toggleFavorite}
        onAddToBag={addToBag}
      />

      <BagDrawer
        isOpen={bagOpen}
        items={bag}
        products={products}
        whatsappNumber={whatsappNumber}
        onClose={() => setBagOpen(false)}
        onUpdateQty={updateBagQty}
        onRemoveItem={removeBagItem}
        onClearBag={() => setBag([])}
        onExplore={() => handleNavigate('catalogo', 'Todas')}
      />
    </div>
  );
}

export default App;
