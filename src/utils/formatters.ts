/**
 * Formata valores numéricos em Kwanzas (ex: 12.500 Kz)
 */
export function formatKwanza(value: number): string {
  if (!Number.isFinite(value)) return '0 Kz';
  const rounded = Math.round(value);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} Kz`;
}

/**
 * Normaliza números angolanos para formato internacional (+244)
 */
export function normalizeAngolaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('244')) return digits;
  if (digits.startsWith('9') && digits.length === 9) return `244${digits}`;
  return digits;
}

export function buildWhatsAppUrl(
  phone: string,
  productName?: string,
  businessName?: string
): string {
  const normalized = normalizeAngolaPhone(phone);
  const text = productName
    ? `Olá ${businessName || ''}! Vi "${productName}" no Marketing Dias e gostaria de saber mais detalhes.`
    : `Olá ${businessName || ''}! Encontrei o seu negócio no Marketing Dias.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(phone: string): string {
  const normalized = normalizeAngolaPhone(phone);
  return `tel:+${normalized}`;
}

/**
 * Comprime imagens carregadas pelo utilizador para caberem com folga nos documentos do Firestore (< 500 KB)
 */
export function compressImageFile(file: File, maxWidth = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro selecionado.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ficheiro de imagem inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Erro ao processar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
