import React, { useMemo, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { LOCATIONS, type Product } from '../types';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { ProductCard } from '../components/ProductCard';

interface SearchScreenProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  products,
  onSelectProduct,
}) => {
  const [queryText, setQueryText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedLocation, setSelectedLocation] = useState('Todas');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return products.filter((p) => {
      const matchesText =
        !q ||
        p.productName.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === 'Todos' || p.category === selectedCategory;
      const matchesLoc =
        selectedLocation === 'Todas' || p.location === selectedLocation;
      return matchesText && matchesCat && matchesLoc;
    });
  }, [products, queryText, selectedCategory, selectedLocation]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-16">
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
          Pesquisar no Marketing Dias
        </h1>

        <div className="max-w-2xl relative">
          <Search
            className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Nome do produto ou negócio..."
            aria-label="Pesquisar por produto ou negócio"
            className="w-full h-12 pl-12 pr-11 rounded-xl border border-slate-300 bg-white text-[#0A2540] placeholder:text-slate-400 text-sm sm:text-base focus:outline-none focus:border-[#0A2540] focus:ring-2 focus:ring-[#FF6B00]/30"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              aria-label="Limpar pesquisa"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0A2540] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <CategoryFilterBar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {['Todas', ...LOCATIONS].map((loc) => {
            const active = selectedLocation === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => setSelectedLocation(loc)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                    : 'bg-white text-[#0A2540] border-slate-200 hover:bg-slate-50'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{loc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5 space-y-4">
        <div className="text-sm font-medium text-slate-500 tabular-nums">
          {results.length}{' '}
          {results.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center space-y-2">
            <Search className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-[#0A2540]">
              Sem resultados correspondentes
            </h2>
            <p className="text-sm text-slate-600">
              Experimente limpar os filtros ou pesquisar outra palavra-chave.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
