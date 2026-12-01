import React, { useState } from 'react';
import { ArrowLeft, ImagePlus, Loader2 } from 'lucide-react';
import { CATEGORIES, type Category, type Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { marketplaceService } from '../lib/marketplaceService';
import { compressImageFile } from '../utils/formatters';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface PublishProductScreenProps {
  editingProduct?: Product;
  onBack: () => void;
  onSaved: () => void;
}

const DEFAULT_PRODUCT_PHOTO =
  '/src/assets/images/product_sneakers_talatona_1796101040222.jpg';

export const PublishProductScreen: React.FC<PublishProductScreenProps> = ({
  editingProduct,
  onBack,
  onSaved,
}) => {
  const { user, business } = useAuth();

  const [photo, setPhoto] = useState(editingProduct?.photo || '');
  const [productName, setProductName] = useState(
    editingProduct?.productName || ''
  );
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : ''
  );
  const [category, setCategory] = useState<Category>(
    editingProduct?.category || business?.category || 'Outros'
  );
  const [description, setDescription] = useState(
    editingProduct?.description || ''
  );
  const [stock, setStock] = useState(
    editingProduct ? String(editingProduct.stock) : '1'
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 900, 0.78);
      setPhoto(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao carregar a imagem.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !business) {
      setErrorMsg('Crie o seu negócio antes de publicar produtos.');
      return;
    }

    const numericPrice = Number(price.replace(/[^0-9.]/g, ''));
    const numericStock = Math.max(0, parseInt(stock || '0', 10) || 0);

    if (productName.trim().length < 2) {
      setErrorMsg('Informe o nome do produto (mínimo 2 caracteres).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Informe um preço válido em Kwanzas (Kz).');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const finalPhoto = photo || DEFAULT_PRODUCT_PHOTO;
      if (editingProduct) {
        await marketplaceService.updateProduct(editingProduct.id, {
          photo: finalPhoto,
          productName: productName.trim(),
          price: numericPrice,
          category,
          description: description.trim(),
          stock: numericStock,
        });
      } else {
        await marketplaceService.createProduct({
          photo: finalPhoto,
          productName: productName.trim(),
          price: numericPrice,
          category,
          description: description.trim(),
          stock: numericStock,
          business,
          ownerId: user.ownerId,
        });
      }
      onSaved();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Não foi possível publicar o produto. Verifique a sua ligação e tente novamente.'
          : 'Erro ao publicar produto.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#0A2540] hover:text-[#FF6B00] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[#0A2540]">
            {editingProduct ? 'Editar Produto' : 'Publicar Produto'}
          </h1>
          <p className="text-sm text-slate-600">
            O produto será associado a{' '}
            <strong className="text-[#0A2540]">{business?.businessName}</strong>.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Upload de Foto */}
          <label className="block rounded-2xl border-2 border-dashed border-[#FF6B00]/60 bg-slate-50 hover:bg-orange-50/40 transition-colors cursor-pointer overflow-hidden">
            {photo ? (
              <div className="relative aspect-[4/3] w-full">
                <ImageWithFallback
                  src={photo}
                  alt="Pré-visualização do produto"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#0A2540]/85 text-white text-xs font-semibold">
                  Trocar foto
                </div>
              </div>
            ) : (
              <div className="py-10 px-4 flex flex-col items-center justify-center gap-2 text-center">
                <ImagePlus className="w-9 h-9 text-[#FF6B00]" aria-hidden="true" />
                <span className="text-sm font-bold text-[#0A2540]">
                  Carregar Foto do Produto
                </span>
                <span className="text-xs text-slate-500">
                  PNG ou JPG até 5 MB
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileSelect(e)}
              className="sr-only"
            />
          </label>

          <div className="space-y-1.5">
            <label
              htmlFor="prod-name"
              className="block text-xs font-bold text-[#0A2540]"
            >
              Nome do Produto
            </label>
            <input
              id="prod-name"
              type="text"
              required
              maxLength={120}
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Ex: Ténis Nike Air, Prato de Mufete..."
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] focus:bg-white focus:outline-none focus:border-[#0A2540]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="prod-price"
                className="block text-xs font-bold text-[#0A2540]"
              >
                Preço (Kz)
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min={1}
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Ex: 15000"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] tabular-nums focus:bg-white focus:outline-none focus:border-[#0A2540]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-stock"
                className="block text-xs font-bold text-[#0A2540]"
              >
                Stock disponível
              </label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="Ex: 10"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] tabular-nums focus:bg-white focus:outline-none focus:border-[#0A2540]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#0A2540]">
              Selecionar Categoria
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                      : 'bg-slate-50 text-[#0A2540] border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="prod-desc"
              className="block text-xs font-bold text-[#0A2540]"
            >
              Descrição
            </label>
            <textarea
              id="prod-desc"
              rows={4}
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva tamanhos, cores, garantia ou condições de entrega..."
              className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] focus:bg-white focus:outline-none focus:border-[#0A2540]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[50px] rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>
                {editingProduct ? 'Guardar Alterações' : 'Publicar Produto'}
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
