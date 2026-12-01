import React, { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Business, Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { marketplaceService } from '../lib/marketplaceService';
import { buildTelUrl, buildWhatsAppUrl } from '../utils/formatters';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';

interface BusinessStoreScreenProps {
  businessId: string;
  businessName?: string;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
}

export const BusinessStoreScreen: React.FC<BusinessStoreScreenProps> = ({
  businessId,
  businessName,
  onBack,
  onSelectProduct,
}) => {
  const { isOnline } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      marketplaceService.getBusinessById(businessId, isOnline),
      marketplaceService.getProductsByBusiness(businessId, isOnline),
    ])
      .then(([biz, prods]) => {
        if (!active) return;
        setBusiness(biz);
        setProducts(prods);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [businessId, isOnline]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-16 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#0A2540] hover:text-[#FF6B00] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar</span>
      </button>

      {/* Cabeçalho do Negócio */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="w-24 h-24 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
          <ImageWithFallback
            src={business?.photo || products[0]?.photo}
            alt={business?.businessName || businessName || 'Negócio'}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
            {business?.businessName || businessName || 'Loja do Negócio'}
          </h1>
          {business && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 font-medium">
              <span className="text-[#FF6B00] font-semibold">{business.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>{business.location}</span>
              </span>
            </div>
          )}
          {business?.description && (
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              {business.description}
            </p>
          )}
        </div>

        {business && (
          <div className="flex flex-wrap sm:flex-col gap-2.5 shrink-0">
            <a
              href={buildWhatsAppUrl(business.whatsapp, undefined, business.businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildTelUrl(business.whatsapp)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0056B3] hover:bg-[#004494] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Ligar Agora</span>
            </a>
          </div>
        )}
      </div>

      {/* Catálogo do Negócio */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-xl font-extrabold text-[#0A2540]">
            Produtos deste negócio
          </h2>
          <span className="text-sm font-medium text-slate-500 tabular-nums">
            {products.length} {products.length === 1 ? 'artigo' : 'artigos'}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] rounded-2xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
            Este negócio ainda não tem produtos publicados.
          </div>
        )}
      </section>
    </div>
  );
};
