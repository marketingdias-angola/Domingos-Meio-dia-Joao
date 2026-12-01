import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  PackagePlus,
  Store,
  Trash2,
} from 'lucide-react';
import type { Business, Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { marketplaceService } from '../lib/marketplaceService';
import { formatKwanza } from '../utils/formatters';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { LoginRegisterScreen } from './LoginRegisterScreen';

interface MyBusinessScreenProps {
  onCreateBusiness: () => void;
  onEditBusiness: (business: Business) => void;
  onPublishProduct: () => void;
  onEditProduct: (product: Product) => void;
  onCatalogChanged: () => void;
}

export const MyBusinessScreen: React.FC<MyBusinessScreenProps> = ({
  onCreateBusiness,
  onEditBusiness,
  onPublishProduct,
  onEditProduct,
  onCatalogChanged,
}) => {
  const { user, business, loading, logout, refreshBusiness, isOnline } = useAuth();

  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [loadingProds, setLoadingProds] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadMyProducts = useCallback(async () => {
    if (!business) {
      setMyProducts([]);
      return;
    }
    setLoadingProds(true);
    try {
      const list = await marketplaceService.getProductsByBusiness(business.id, isOnline);
      setMyProducts(list);
    } finally {
      setLoadingProds(false);
    }
  }, [business, isOnline]);

  useEffect(() => {
    if (user) {
      void refreshBusiness();
    }
  }, [user?.id]);

  useEffect(() => {
    void loadMyProducts();
  }, [loadMyProducts]);

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    try {
      await marketplaceService.deleteProduct(confirmDelete.id);
      setConfirmDelete(null);
      await loadMyProducts();
      onCatalogChanged();
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6B00]" />
      </div>
    );
  }

  if (!user) {
    return <LoginRegisterScreen onSuccess={() => void refreshBusiness()} />;
  }

  if (!business) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 pb-20">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto">
            <Store className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#0A2540]">
              Olá, {user.name}!
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Ainda não criou o perfil do seu negócio. Preencha os dados da sua loja para começar a publicar produtos em Angola.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCreateBusiness}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer"
            >
              Criar Meu Negócio
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540]">
            Meu Negócio
          </h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#0A2540] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>

      {/* Cartão do Negócio */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-20 h-20 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
          <ImageWithFallback
            src={business.photo}
            alt={business.businessName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <h2 className="text-xl font-extrabold text-[#0A2540] truncate">
            {business.businessName}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 font-medium">
            <span className="text-[#FF6B00] font-semibold">{business.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{business.location}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold tabular-nums">
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{business.whatsapp}</span>
            </span>
          </div>
          {business.description && (
            <p className="text-sm text-slate-600 line-clamp-2">
              {business.description}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onEditBusiness(business)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#0A2540] text-[#0A2540] hover:bg-[#0A2540] hover:text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar Meu Negócio</span>
          </button>

          <button
            type="button"
            onClick={onPublishProduct}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <PackagePlus className="w-4 h-4" />
            <span>+ Publicar Novo Produto</span>
          </button>
        </div>
      </div>

      {/* Lista de Produtos Publicados */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0A2540]">
            Meus Produtos Publicados
          </h2>
          <span className="text-sm font-medium text-slate-500 tabular-nums">
            {myProducts.length} {myProducts.length === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        {loadingProds ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#FF6B00]" />
          </div>
        ) : myProducts.length > 0 ? (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
            {myProducts.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                  <ImageWithFallback
                    src={item.photo}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-[#0A2540] truncate">
                    {item.productName}
                  </h3>
                  <div className="text-sm sm:text-base font-extrabold text-[#FF6B00] tabular-nums">
                    {formatKwanza(item.price)}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {item.category} · Stock: {item.stock}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditProduct(item)}
                    aria-label={`Editar ${item.productName}`}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[#0A2540] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(item)}
                    aria-label={`Eliminar ${item.productName}`}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Eliminar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Ainda não publicou nenhum produto no seu negócio.
            </p>
            <button
              type="button"
              onClick={onPublishProduct}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-sm font-bold cursor-pointer"
            >
              + Publicar Novo Produto
            </button>
          </div>
        )}
      </section>

      {/* Modal de Confirmação de Eliminação */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3
              id="delete-modal-title"
              className="text-lg font-extrabold text-[#0A2540]"
            >
              Eliminar Produto
            </h3>
            <p className="text-sm text-slate-600">
              Tem a certeza que deseja eliminar{' '}
              <strong className="text-[#0A2540]">
                {confirmDelete.productName}
              </strong>
              ? Esta ação não pode ser desfeita.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDelete(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {deletingId ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Eliminar</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
