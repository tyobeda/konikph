export interface SignerItem {
  id?: string;
  name: string;
  position: string;
  identifier?: string;
  signatureUrl?: string;
  stampUrl?: string;
  column: 'left' | 'center' | 'right';
  // Transform options for Signature
  sigScale?: number;     // e.g. 1.0 (0.4 - 2.5)
  sigOffsetX?: number;   // e.g. 0 px
  sigOffsetY?: number;   // e.g. 0 px
  sigRotate?: number;    // e.g. 0 deg (-180 to 180)
  // Transform options for Stamp / Cap
  stampScale?: number;   // e.g. 1.0 (0.4 - 2.5)
  stampOffsetX?: number; // e.g. 0 px
  stampOffsetY?: number; // e.g. 0 px
  stampRotate?: number;  // e.g. -12 deg (-180 to 180)
}

export interface KopSnapshot {
  id?: string;
  name?: string;
  logoLeft?: string | null;
  logoRight?: string | null;
  line1: string;
  line2: string;
  line3?: string | null;
  address: string;
  contact?: string | null;
  borderStyle?: string;
  // Logo transform options
  logoLeftScale?: number;
  logoLeftOffsetX?: number;
  logoLeftOffsetY?: number;
  logoLeftRotate?: number;
  logoRightScale?: number;
  logoRightOffsetX?: number;
  logoRightOffsetY?: number;
  logoRightRotate?: number;
}

export function toRomanMonth(month: number): string {
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  return romans[Math.max(0, Math.min(11, month))] || 'I';
}

export function formatIndonesianDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function generateLetterNumberSuggestion(seq: number, date: Date = new Date(), orgCode: string = 'KONI-KPH'): string {
  const padded = String(seq).padStart(3, '0');
  const roman = toRomanMonth(date.getMonth());
  const year = date.getFullYear();
  return `${padded}/${orgCode}/${roman}/${year}`;
}

