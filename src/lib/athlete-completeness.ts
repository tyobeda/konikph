export interface CompletenessItem {
  id: string;
  label: string;
  category: 'identitas' | 'cabor' | 'berkas';
  filled: boolean;
  required?: boolean;
}

export interface StudentDocItem {
  id: string;
  label: string;
  filled: boolean;
}

export interface AthleteCompletenessResult {
  score: number;
  total: number;
  percentage: number;
  isComplete: boolean;
  items: CompletenessItem[];
  missing: CompletenessItem[];
  completed: CompletenessItem[];
  studentItems?: StudentDocItem[];
}

/**
 * Menghitung tingkat kelengkapan berkas data atlet (Skor / 10).
 * Hanya Nama Lengkap yang wajib, 9 form lainnya opsional.
 * Menghasilkan daftar data yang belum lengkap saat di-hover.
 */
export function getAthleteCompleteness(athlete: any): AthleteCompletenessResult {
  if (!athlete) {
    return {
      score: 0,
      total: 10,
      percentage: 0,
      isComplete: false,
      items: [],
      missing: [],
      completed: [],
    };
  }

  const items: CompletenessItem[] = [
    {
      id: 'name',
      label: 'Nama Lengkap',
      category: 'identitas',
      filled: Boolean(athlete.name && String(athlete.name).trim().length > 0),
      required: true,
    },
    {
      id: 'nik',
      label: 'NIK (16 Digit)',
      category: 'identitas',
      filled: Boolean(athlete.nik && /^\d{16}$/.test(String(athlete.nik).trim())),
    },
    {
      id: 'birthPlace',
      label: 'Tempat Lahir',
      category: 'identitas',
      filled: Boolean(athlete.birthPlace && String(athlete.birthPlace).trim().length > 0),
    },
    {
      id: 'birthDate',
      label: 'Tanggal Lahir',
      category: 'identitas',
      filled: Boolean(athlete.birthDate),
    },
    {
      id: 'address',
      label: 'Alamat Domisili',
      category: 'identitas',
      filled: Boolean(athlete.address && String(athlete.address).trim().length > 0),
    },
    {
      id: 'phone',
      label: 'No. WhatsApp / HP',
      category: 'identitas',
      filled: Boolean(athlete.phone && String(athlete.phone).trim().length > 0),
    },
    {
      id: 'cabor',
      label: 'Cabang Olahraga',
      category: 'cabor',
      filled: Boolean(
        (athlete.caborCode && String(athlete.caborCode).trim().length > 0) ||
        (athlete.caborName && String(athlete.caborName).trim().length > 0)
      ),
    },
    {
      id: 'photo',
      label: 'Pasfoto Resmi (2:3)',
      category: 'berkas',
      filled: Boolean(athlete.photo && String(athlete.photo).trim().length > 0),
    },
    {
      id: 'ktpDoc',
      label: 'Dokumen KTP / KIA',
      category: 'berkas',
      filled: Boolean(athlete.ktpDoc && String(athlete.ktpDoc).trim().length > 0),
    },
    {
      id: 'kkDoc',
      label: 'Dokumen Kartu Keluarga (KK)',
      category: 'berkas',
      filled: Boolean(athlete.kkDoc && String(athlete.kkDoc).trim().length > 0),
    },
  ];

  const completed = items.filter((i) => i.filled);
  const missing = items.filter((i) => !i.filled);
  const score = completed.length;
  const total = items.length; // 10

  let studentItems: StudentDocItem[] | undefined;
  if (athlete.isStudent) {
    studentItems = [
      {
        id: 'schoolName',
        label: 'Asal Sekolah',
        filled: Boolean(athlete.schoolName && String(athlete.schoolName).trim().length > 0),
      },
      {
        id: 'studentCardDoc',
        label: 'Kartu Pelajar',
        filled: Boolean(athlete.studentCardDoc && String(athlete.studentCardDoc).trim().length > 0),
      },
      {
        id: 'schoolLetterDoc',
        label: 'Surat Keterangan Sekolah',
        filled: Boolean(athlete.schoolLetterDoc && String(athlete.schoolLetterDoc).trim().length > 0),
      },
    ];
  }

  return {
    score,
    total,
    percentage: Math.round((score / total) * 100),
    isComplete: score === total,
    items,
    missing,
    completed,
    studentItems,
  };
}
