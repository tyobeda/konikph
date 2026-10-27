'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  User,
  FileText,
  CreditCard,
  Building2,
  GraduationCap,
  Calendar,
  Phone,
  MapPin,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { createAthlete, updateAthlete, AthleteInput } from '@/actions/athlete';
import { getAthleteCompleteness } from '@/lib/athlete-completeness';

interface AthleteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  athlete?: any | null; // If editing
  caborList: Array<{ code: string; name: string }>;
  defaultEventId?: string;
  defaultCaborCode?: string;
  defaultCaborName?: string;
}

export function AthleteFormModal({
  isOpen,
  onClose,
  onSuccess,
  athlete,
  caborList,
  defaultEventId,
  defaultCaborCode,
  defaultCaborName,
}: AthleteFormModalProps) {
  const isEditing = Boolean(athlete);

  const [formData, setFormData] = useState<AthleteInput>({
    nik: '',
    name: '',
    gender: 'Laki-laki',
    birthPlace: '',
    birthDate: '',
    address: '',
    phone: '',
    caborCode: defaultCaborCode || (caborList[0]?.code || 'FORKI'),
    caborName: defaultCaborName || (caborList[0]?.name || 'Karate (FORKI)'),
    photo: '',
    ktpDoc: '',
    kkDoc: '',
    isStudent: false,
    schoolName: '',
    studentCardDoc: '',
    schoolLetterDoc: '',
    bloodType: '-',
    height: undefined,
    weight: undefined,
    status: 'Aktif',
    eventId: defaultEventId,
    categories: [],
    notes: '',
  });

  const [categoryInput, setCategoryInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Uploading state indicators for each file slot
  const [uploadingState, setUploadingState] = useState<{
    photo?: boolean;
    ktpDoc?: boolean;
    kkDoc?: boolean;
    studentCardDoc?: boolean;
    schoolLetterDoc?: boolean;
  }>({});

  useEffect(() => {
    if (athlete) {
      const birthDateStr = athlete.birthDate
        ? new Date(athlete.birthDate).toISOString().split('T')[0]
        : '';

      setFormData({
        nik: athlete.nik || '',
        name: athlete.name || '',
        gender: athlete.gender || 'Laki-laki',
        birthPlace: athlete.birthPlace || '',
        birthDate: birthDateStr,
        address: athlete.address || '',
        phone: athlete.phone || '',
        caborCode: athlete.caborCode || defaultCaborCode || '',
        caborName: athlete.caborName || defaultCaborName || '',
        photo: athlete.photo || '',
        ktpDoc: athlete.ktpDoc || '',
        kkDoc: athlete.kkDoc || '',
        isStudent: Boolean(athlete.isStudent),
        schoolName: athlete.schoolName || '',
        studentCardDoc: athlete.studentCardDoc || '',
        schoolLetterDoc: athlete.schoolLetterDoc || '',
        bloodType: athlete.bloodType || '-',
        height: athlete.height || undefined,
        weight: athlete.weight || undefined,
        status: athlete.status || 'Aktif',
        eventId: defaultEventId,
        categories: [],
        notes: '',
      });
    } else {
      setFormData({
        nik: '',
        name: '',
        gender: 'Laki-laki',
        birthPlace: '',
        birthDate: '',
        address: '',
        phone: '',
        caborCode: defaultCaborCode || (caborList[0]?.code || 'FORKI'),
        caborName: defaultCaborName || (caborList[0]?.name || 'Karate (FORKI)'),
        photo: '',
        ktpDoc: '',
        kkDoc: '',
        isStudent: false,
        schoolName: '',
        studentCardDoc: '',
        schoolLetterDoc: '',
        bloodType: '-',
        height: undefined,
        weight: undefined,
        status: 'Aktif',
        eventId: defaultEventId,
        categories: [],
        notes: '',
      });
    }
    setCategoryInput('');
    setErrorMessage(null);
  }, [athlete, isOpen, defaultEventId, defaultCaborCode, defaultCaborName, caborList]);

  if (!isOpen) return null;

  // Generic File Upload Handler
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'photo' | 'ktpDoc' | 'kkDoc' | 'studentCardDoc' | 'schoolLetterDoc'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingState((prev) => ({ ...prev, [field]: true }));
    setErrorMessage(null);

    try {
      const data = new FormData();
      data.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });

      const json = await res.json();
      if (json.success && json.url) {
        setFormData((prev) => ({ ...prev, [field]: json.url }));
      } else {
        setErrorMessage(json.error || `Gagal mengunggah berkas untuk ${field}`);
      }
    } catch (err: any) {
      setErrorMessage(`Terjadi kesalahan saat unggah: ${err.message}`);
    } finally {
      setUploadingState((prev) => ({ ...prev, [field]: false }));
      e.target.value = '';
    }
  };

  // Add category / nomor perlombaan tag
  const handleAddCategory = () => {
    const trimmed = categoryInput.trim();
    if (!trimmed) return;
    if (formData.categories?.includes(trimmed)) {
      setCategoryInput('');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      categories: [...(prev.categories || []), trimmed],
    }));
    setCategoryInput('');
  };

  // Remove category tag
  const handleRemoveCategory = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      categories: (prev.categories || []).filter((_, i) => i !== index),
    }));
  };

  const completeness = getAthleteCompleteness(formData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Hanya Nama Lengkap yang wajib diisi, form lainnya boleh kosong
    if (!formData.name.trim()) {
      setErrorMessage('Nama Lengkap atlet wajib diisi!');
      return;
    }

    if (formData.nik && formData.nik.trim() && !/^\d{16}$/.test(formData.nik.trim())) {
      setErrorMessage('Jika NIK diisi, harus berupa 16 digit angka sesuai KTP/KK!');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && athlete?.id) {
        const res = await updateAthlete(athlete.id, formData);
        if (res.success) {
          onSuccess();
          onClose();
        } else {
          setErrorMessage(res.error || 'Gagal memperbarui data atlet.');
        }
      } else {
        const res = await createAthlete(formData);
        if (res.success) {
          onSuccess();
          onClose();
        } else {
          setErrorMessage(res.error || 'Gagal mendaftarkan atlet baru.');
        }
      }
    } catch (err: any) {
      setErrorMessage(`Terjadi kesalahan sistem: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-3xl w-full my-auto shadow-2xl border border-gray-150 dark:border-gray-800 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* HEADER */}
        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-orange-500/5 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F26522]/10 text-[#F26522] flex items-center justify-center font-black">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white leading-tight">
                {isEditing ? 'Perbarui Rekam Data Atlet' : 'Pemberkasan Atlet Baru (Porprov / Kejuaraan)'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Semua form boleh dikosongkan kecuali <strong className="text-gray-900 dark:text-white">Nama Lengkap</strong>.
                </p>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                  completeness.isComplete
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  Kelengkapan: {completeness.score}/10 {completeness.isComplete ? 'Lengkap' : `(${completeness.missing.length} belum)`}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* ERROR BANNER */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl flex items-start gap-2.5 text-xs font-semibold animate-in fade-in">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* SECTION 1: FOTO RESMI 2:3 & IDENTITAS UTAMA */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-gray-700/80 space-y-4">
            <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#F26522]"></span>
              Foto Atlet & Biodata Pokok
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-5">
              {/* Foto Rasio 2:3 Preview */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div className="relative w-28 h-36 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-700 border-2 border-dashed border-[#F26522]/40 flex items-center justify-center shadow-md group">
                  {formData.photo ? (
                    <img
                      src={formData.photo}
                      alt="Pasfoto Atlet"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-2 text-gray-400 flex flex-col items-center">
                      <User size={36} className="mb-1 opacity-50" />
                      <span className="text-[10px] font-bold">Foto Rasio 2:3</span>
                      <span className="text-[9px] text-gray-400">(Opsional)</span>
                    </div>
                  )}

                  {uploadingState.photo && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white text-[10px] font-bold">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mb-1" />
                      <span>Upload...</span>
                    </div>
                  )}
                </div>

                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F26522] hover:bg-[#d85417] text-white text-[11px] font-bold rounded-xl shadow-xs transition-all">
                  <Upload size={12} />
                  <span>{formData.photo ? 'Ganti Foto' : 'Unggah Foto 2:3'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'photo')}
                    disabled={uploadingState.photo}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Biodata Pokok */}
              <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* NIK */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    NIK (Nomor Induk Kependudukan) <span className="text-[11px] font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={formData.nik || ''}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value.replace(/\D/g, '') })}
                    placeholder="16 Digit Angka NIK (KTP / KIA / KK)"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs font-mono font-bold text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Kunci identitas atlet bila diisi. 1 atlet hanya dapat memiliki 1 rekam data unik di sistem.
                  </p>
                </div>

                {/* Nama Lengkap */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Nama Lengkap Atlet <span className="text-red-500">* (Wajib)</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Arya Pratama"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs font-extrabold text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                </div>

                {/* Jenis Kelamin */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={formData.gender || 'Laki-laki'}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs font-semibold text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  >
                    <option value="Laki-laki">Laki-laki (Putra)</option>
                    <option value="Perempuan">Perempuan (Putri)</option>
                  </select>
                </div>

                {/* Cabang Olahraga */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Cabang Olahraga (Cabor)
                  </label>
                  <select
                    value={formData.caborCode || ''}
                    onChange={(e) => {
                      const selectedCode = e.target.value;
                      const selectedCabor = caborList.find((c) => c.code === selectedCode);
                      setFormData({
                        ...formData,
                        caborCode: selectedCode,
                        caborName: selectedCabor?.name || selectedCode,
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs font-bold text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  >
                    <option value="">-- Pilih Cabang Olahraga --</option>
                    {caborList.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tempat Lahir */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Tempat Lahir <span className="text-[11px] font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.birthPlace || ''}
                    onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                    placeholder="e.g. Kepahiang"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                </div>

                {/* Tanggal Lahir */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Tanggal Lahir <span className="text-[11px] font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <input
                    type="date"
                    value={typeof formData.birthDate === 'string' ? formData.birthDate : ''}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                </div>

                {/* Kontak WhatsApp */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    No. Handphone / WhatsApp (Atlet atau Wali) <span className="text-[11px] font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 081234567890"
                    className="w-full px-3.5 py-2 bg-white dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                </div>

                {/* Alamat Domisili */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Alamat Lengkap Domisili <span className="text-[11px] font-normal text-gray-400">(Opsional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten Kepahiang"
                    className="w-full px-3.5 py-2 bg-white dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: DOKUMEN KEPENDUDUKAN (KTP & KK) */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-gray-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                Upload Dokumen Kependudukan
              </div>
              <span className="text-[10px] text-gray-400 font-semibold">(Boleh diisi menyusul)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Dokumen KTP / KIA */}
              <div className="p-3.5 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="text-blue-500" size={18} />
                    <div>
                      <div className="text-xs font-bold text-gray-900 dark:text-white">
                        Dokumen KTP / KIA <span className="text-[10px] text-gray-400 font-normal">(Opsional)</span>
                      </div>
                      <div className="text-[10px] text-gray-400">PDF, JPG, PNG (Maks 5MB)</div>
                    </div>
                  </div>
                  {formData.ktpDoc && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-full">
                      <CheckCircle2 size={11} /> Terunggah
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold rounded-xl transition-all">
                    <Upload size={13} />
                    <span>{uploadingState.ktpDoc ? 'Mengunggah...' : formData.ktpDoc ? 'Ganti File KTP' : 'Unggah File KTP / KIA'}</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={(e) => handleFileUpload(e, 'ktpDoc')}
                      disabled={uploadingState.ktpDoc}
                      className="hidden"
                    />
                  </label>
                  {formData.ktpDoc && (
                    <a
                      href={formData.ktpDoc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-xl hover:underline"
                    >
                      Buka
                    </a>
                  )}
                </div>
              </div>

              {/* Dokumen KK (Kartu Keluarga) */}
              <div className="p-3.5 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="text-indigo-500" size={18} />
                    <div>
                      <div className="text-xs font-bold text-gray-900 dark:text-white">
                        Dokumen Kartu Keluarga (KK) <span className="text-[10px] text-gray-400 font-normal">(Opsional)</span>
                      </div>
                      <div className="text-[10px] text-gray-400">PDF, JPG, PNG (Maks 5MB)</div>
                    </div>
                  </div>
                  {formData.kkDoc && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-full">
                      <CheckCircle2 size={11} /> Terunggah
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold rounded-xl transition-all">
                    <Upload size={13} />
                    <span>{uploadingState.kkDoc ? 'Mengunggah...' : formData.kkDoc ? 'Ganti File KK' : 'Unggah File Kartu Keluarga'}</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={(e) => handleFileUpload(e, 'kkDoc')}
                      disabled={uploadingState.kkDoc}
                      className="hidden"
                    />
                  </label>
                  {formData.kkDoc && (
                    <a
                      href={formData.kkDoc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-xl hover:underline"
                    >
                      Buka
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: STATUS PELAJAR / SEKOLAH */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-gray-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                Status Pelajar / Sekolah
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isStudent}
                  onChange={(e) => setFormData({ ...formData, isStudent: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F26522]"></div>
                <span className="ml-2 text-xs font-bold text-gray-700 dark:text-gray-300">
                  {formData.isStudent ? 'Ya, Masih Sekolah' : 'Tidak / Kategori Umum'}
                </span>
              </label>
            </div>

            {formData.isStudent && (
              <div className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4 animate-in fade-in duration-200">
                {/* Asal Sekolah */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Nama / Asal Sekolah <span className="text-[10px] text-gray-400 font-normal">(Opsional)</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      value={formData.schoolName || ''}
                      onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                      placeholder="e.g. SMA Negeri 1 Kepahiang / SMPN 2 Kepahiang"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs font-bold text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kartu Pelajar */}
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        Upload Kartu Pelajar
                      </span>
                      {formData.studentCardDoc && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                          <CheckCircle2 size={11} /> Terunggah
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold rounded-xl transition-all">
                        <Upload size={12} />
                        <span>{uploadingState.studentCardDoc ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => handleFileUpload(e, 'studentCardDoc')}
                          disabled={uploadingState.studentCardDoc}
                          className="hidden"
                        />
                      </label>
                      {formData.studentCardDoc && (
                        <a
                          href={formData.studentCardDoc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 bg-gray-200 dark:bg-gray-700 text-xs font-semibold rounded-xl"
                        >
                          Lihat
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Surat dari Sekolah */}
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        Surat Rekomendasi / Keterangan Sekolah
                      </span>
                      {formData.schoolLetterDoc && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                          <CheckCircle2 size={11} /> Terunggah
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold rounded-xl transition-all">
                        <Upload size={12} />
                        <span>{uploadingState.schoolLetterDoc ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => handleFileUpload(e, 'schoolLetterDoc')}
                          disabled={uploadingState.schoolLetterDoc}
                          className="hidden"
                        />
                      </label>
                      {formData.schoolLetterDoc && (
                        <a
                          href={formData.schoolLetterDoc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 bg-gray-200 dark:bg-gray-700 text-xs font-semibold rounded-xl"
                        >
                          Lihat
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 4: PERLOMBAAN YANG DIIKUTI (BISA LEBIH DARI 1) */}
          {defaultEventId && (
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 sm:p-5 rounded-2xl border border-gray-200 dark:border-gray-700/80 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                Nomor / Kategori Perlombaan yang Diikuti (Bisa Lebih dari 1)
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="e.g. Kumite -67kg Putra, Kata Beregu, Lari 100m, dll."
                    className="flex-1 px-3.5 py-2 bg-white dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1 shrink-0"
                  >
                    <Plus size={14} />
                    <span>Tambah Nomor</span>
                  </button>
                </div>

                {/* List tags */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {(formData.categories || []).map((cat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-full"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCategory(idx)}
                        className="text-purple-400 hover:text-purple-600 p-0.5 rounded-full"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {(!formData.categories || formData.categories.length === 0) && (
                    <p className="text-[11px] text-gray-400 italic">
                      Belum ada nomor perlombaan yang ditambahkan. Ketik nama nomor lomba lalu klik Tambah.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </form>

        {/* FOOTER */}
        <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3 shrink-0 bg-gray-50/50 dark:bg-gray-900/50">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-gray-800 rounded-xl transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-extrabold rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>{isEditing ? 'Perbarui Rekam Data Atlet' : 'Simpan & Daftarkan Atlet'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
