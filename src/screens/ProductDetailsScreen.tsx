import React, { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, MessageCircle, Phone, Store } from 'lucide-react';
import type { Business, Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { marketplaceService } from '../lib/marketplaceService';
import { buildTelUrl, buildWhatsAppUrl, formatKwanza } from '../utils/formatters';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface ProductDetailsScreenProps {
  product: Product;
  onBack: () => void;
  onOpenBusinessStore: (businessId: string, businessName?: string) => void;
}

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({
  product,
  onBack,
  onOpenBusinessStore,
}) => {
  const { isOnline } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    let active = true;
    marketplaceService
      .getBusinessById(product.businessId, isOnline)
      .then((biz) => {
        if (active && biz) setBusiness(biz);
      })
      .catch(() => {
        // Usa os metadados do próprio produto caso o carregamento falhe
      });
    return () => {
      active = false;
    };
  }, [product.businessId, isOnline]);

  const contactPhone = business?.whatsapp || product.whatsapp;
  const businessCategory = business?.category || product.category;
  const businessLocation = business?.location || product.location;
  const businessName = business?.businessName || product.businessName;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-16 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#0A2540] hover:text-[#FF6B00] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Foto Grande do Produto */}
        <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
          <div className="aspect-[4/3] w-full">
            <ImageWithFallback
              src={product.photo}
              alt={product.productName}
              fallbackLabel={product.productName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Módulo Contíguo de Compra / Contacto */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.stock > 0
                  ? `Em stock (${product.stock})`
                  : 'Sob encomenda'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540] leading-tight text-balance">
              {product.productName}
            </h1>

            <div className="text-3xl font-extrabold text-[#FF6B00] tabular-nums">
              {formatKwanza(product.price)}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-2">
            <h2 className="text-sm font-bold text-[#0A2540]">Descrição</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {product.description || 'Sem descrição adicional fornecida pelo vendedor.'}
            </p>
          </div>

          {/* Dois Botões Grandes de Contacto */}
          <div className="space-y-3 pt-1">
            <a
              href={buildWhatsAppUrl(contactPhone, product.productName, businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base flex items-center justify-center gap-2.5 transition-colors"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>Falar no WhatsApp</span>
            </a>

            <a
              href={buildTelUrl(contactPhone)}
              className="w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-[#0056B3] hover:bg-[#004494] text-white font-bold text-base flex items-center justify-center gap-2.5 transition-colors"
            >
              <Phone className="w-5 h-5" aria-hidden="true" />
              <span>Ligar Agora</span>
            </a>
          </div>

          {/* Informação do Negócio */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
                <ImageWithFallback
                  src={business?.photo || product.photo}
                  alt={businessName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-xs font-medium text-slate-500">
                  Vendido por
                </div>
                <div className="text-base font-bold text-[#0A2540] truncate">
                  {businessName}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span>{businessCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{businessLocation}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenBusinessStore(product.businessId, businessName)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#0A2540] text-[#0A2540] hover:bg-[#0A2540] hover:text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Store className="w-4 h-4" aria-hidden="true" />
              <span>Ver todos produtos deste negócio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
