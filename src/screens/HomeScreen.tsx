import React, { useMemo, useState } from 'react';
import { RefreshCw, Search, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { ProductCard } from '../components/ProductCard';

interface HomeScreenProps {
  products: Product[];
  recentProducts: Product[];
  loading: boolean;
  onRefresh: () => void;
  onSelectProduct: (product: Product) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  products,
  recentProducts,
  loading,
  onRefresh,
  onSelectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat =
        selectedCategory === 'Todos' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Search Section */}
      <section className="bg-[#0A2540] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-5">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Produtos e negócios locais em Angola
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Explore ofertas em Kwanzas sem precisar de conta e fale diretamente com os comerciantes pelo WhatsApp.
            </p>
          </div>

          <div className="max-w-2xl relative">
            <Search
              className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar produtos, negócios..."
              aria-label="Pesquisar produtos ou negócios"
              className="w-full h-12 pl-12 pr-11 rounded-xl bg-white text-[#0A2540] placeholder:text-slate-400 text-sm sm:text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar pesquisa"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0A2540] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Horizontal Categories */}
        <CategoryFilterBar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Recently Viewed Offline Cache */}
        {recentProducts.length > 0 && !searchQuery.trim() && selectedCategory === 'Todos' && (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2.5">
              <h2 className="text-base sm:text-lg font-bold text-[#0A2540]">
                Vistos recentemente
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Disponível offline
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {recentProducts.slice(0, 4).map((item) => (
                <ProductCard
                  key={`recent_${item.id}`}
                  product={item}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          </section>
        )}

        {/* Featured Products Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div className="flex items-baseline gap-3">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A2540]">
                Negócios em Destaque
              </h2>
              <span className="text-xs sm:text-sm font-medium text-slate-500 tabular-nums">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'produto' : 'produtos'}
              </span>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0A2540] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>

          {loading && products.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white animate-pulse"
                >
                  <div className="aspect-[4/3] bg-slate-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-16 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-5 w-24 bg-slate-100 rounded mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center space-y-2">
              <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-[#0A2540]">
                Nenhum produto encontrado
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Tente pesquisar outro nome de produto ou negócio, ou selecione outra categoria.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
