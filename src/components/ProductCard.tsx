import React from 'react';
import { MapPin } from 'lucide-react';
import type { Product } from '../types';
import { formatKwanza } from '../utils/formatters';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group text-left w-full bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00] flex flex-col"
    >
      <div className="w-full aspect-[4/3] bg-slate-50 overflow-hidden">
        <ImageWithFallback
          src={product.photo}
          alt={product.productName}
          fallbackLabel={product.productName}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-500 truncate">
            {product.category}
          </div>
          <h3 className="text-sm sm:text-[15px] font-semibold text-[#0A2540] leading-snug line-clamp-2 min-h-[2.5rem]">
            {product.productName}
          </h3>
        </div>

        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <div className="text-base sm:text-lg font-bold text-[#FF6B00] tabular-nums">
            {formatKwanza(product.price)}
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-medium text-[#0A2540] truncate">
              {product.businessName}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>{product.location}</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
};
