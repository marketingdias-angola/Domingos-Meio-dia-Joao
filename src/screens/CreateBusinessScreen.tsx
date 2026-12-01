import React, { useState } from 'react';
import { ArrowLeft, Camera, Loader2 } from 'lucide-react';
import {
  CATEGORIES,
  LOCATIONS,
  type AngolaLocation,
  type Business,
  type Category,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { marketplaceService } from '../lib/marketplaceService';
import { compressImageFile } from '../utils/formatters';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface CreateBusinessScreenProps {
  editingBusiness?: Business;
  onBack: () => void;
  onSaved: () => void;
}

const DEFAULT_BUSINESS_PHOTO =
  '/src/assets/images/product_mufete_luanda_1796101039158.jpg';

export const CreateBusinessScreen: React.FC<CreateBusinessScreenProps> = ({
  editingBusiness,
  onBack,
  onSaved,
}) => {
  const { user, setBusinessState } = useAuth();

  const [businessName, setBusinessName] = useState(
    editingBusiness?.businessName || ''
  );
  const [category, setCategory] = useState<Category>(
    editingBusiness?.category || 'Comida'
  );
  const [whatsapp, setWhatsapp] = useState(editingBusiness?.whatsapp || '');
  const [location, setLocation] = useState<AngolaLocation>(
    editingBusiness?.location || 'Luanda'
  );
  const [description, setDescription] = useState(
    editingBusiness?.description || ''
  );
  const [photo, setPhoto] = useState(editingBusiness?.photo || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 800, 0.75);
      setPhoto(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao processar a foto.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg('');

    if (businessName.trim().length < 2) {
      setErrorMsg('Informe o nome do negócio (mínimo 2 caracteres).');
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 7) {
      setErrorMsg('Informe um número de WhatsApp válido de Angola.');
      return;
    }

    setSaving(true);
    try {
      const finalPhoto = photo || DEFAULT_BUSINESS_PHOTO;
      if (editingBusiness) {
        const updated = await marketplaceService.updateBusiness(editingBusiness.id, {
          businessName: businessName.trim(),
          category,
          whatsapp: whatsapp.trim(),
          location,
          description: description.trim(),
          photo: finalPhoto,
        });
        setBusinessState(updated);
      } else {
        const created = await marketplaceService.createBusiness({
          businessName: businessName.trim(),
          category,
          whatsapp: whatsapp.trim(),
          location,
          description: description.trim(),
          photo: finalPhoto,
          ownerId: user.ownerId,
        });
        setBusinessState(created);
      }
      onSaved();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Não foi possível guardar os dados do negócio. Verifique a sua ligação.'
          : 'Erro inesperado ao guardar o negócio.'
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
            {editingBusiness ? 'Editar Meu Negócio' : 'Criar Meu Negócio'}
          </h1>
          <p className="text-sm text-slate-600">
            Preencha os detalhes da sua loja para que os clientes em Angola possam encontrá-lo.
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
          {/* Foto do Negócio */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-50">
              {photo ? (
                <ImageWithFallback
                  src={photo}
                  alt="Pré-visualização do negócio"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Camera className="w-8 h-8" />
                </div>
              )}
            </div>
            <label className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#0A2540] cursor-pointer inline-flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#FF6B00]" />
              <span>{photo ? 'Alterar Foto do Negócio' : 'Carregar Foto do Negócio'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleFileSelect(e)}
                className="sr-only"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="biz-name"
              className="block text-xs font-bold text-[#0A2540]"
            >
              Nome do Negócio
            </label>
            <input
              id="biz-name"
              type="text"
              required
              maxLength={100}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Ex: Loja da Maria"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] focus:bg-white focus:outline-none focus:border-[#0A2540]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#0A2540]">
              Escolher Categoria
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
              htmlFor="biz-whatsapp"
              className="block text-xs font-bold text-[#0A2540]"
            >
              Telefone WhatsApp
            </label>
            <input
              id="biz-whatsapp"
              type="tel"
              required
              maxLength={24}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Ex: 923 000 000"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-[#0A2540] tabular-nums focus:bg-white focus:outline-none focus:border-[#0A2540]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#0A2540]">
              Localização
            </span>
            <div className="flex flex-wrap gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocation(loc)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    location === loc
                      ? 'bg-[#0A2540] text-white border-[#0A2540]'
                      : 'bg-slate-50 text-[#0A2540] border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="biz-desc"
              className="block text-xs font-bold text-[#0A2540]"
            >
              Descrição
            </label>
            <textarea
              id="biz-desc"
              rows={4}
              maxLength={800}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Conte aos clientes o que o seu negócio vende e como faz entregas..."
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
                {editingBusiness ? 'Guardar Alterações' : 'Criar Meu Negócio'}
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
