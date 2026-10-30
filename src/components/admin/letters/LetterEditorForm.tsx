'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Printer,
  Save,
  Building,
  UserCheck,
  RefreshCw,
  Plus,
  Trash2,
  Upload,
  CheckCircle,
  FileText,
  Calendar,
  Image as ImageIcon,
  Eye,
  Sliders,
} from 'lucide-react';
import { MediaGalleryModal } from '@/components/admin/MediaGalleryModal';
import LetterPaperPreview from './LetterPaperPreview';
import LetterRichEditor from './LetterRichEditor';
import KopManagerModal, { KopData } from './KopManagerModal';
import SignerManagerModal, { SignerData } from './SignerManagerModal';
import { SignerItem, KopSnapshot } from '@/lib/letters';

interface LetterEditorFormProps {
  initialLetter?: any;
  isEditing?: boolean;
}

export default function LetterEditorForm({
  initialLetter,
  isEditing = false,
}: LetterEditorFormProps) {
  const router = useRouter();

  // State Form
  const [paperSize, setPaperSize] = useState<'A4' | 'F4'>(initialLetter?.paperSize || 'A4');
  const [letterNumber, setLetterNumber] = useState(initialLetter?.letterNumber || '');
  const [sequenceNumber, setSequenceNumber] = useState<number | undefined>(initialLetter?.sequenceNumber);
  const [place, setPlace] = useState(initialLetter?.place || 'Kepahiang');
  const [letterDate, setLetterDate] = useState(
    initialLetter?.letterDate
      ? new Date(initialLetter.letterDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );
  const [nature, setNature] = useState(initialLetter?.nature || 'Biasa');
  const [attachments, setAttachments] = useState(initialLetter?.attachments || '-');
  const [subject, setSubject] = useState(initialLetter?.subject || '');
  const [recipient, setRecipient] = useState(
    initialLetter?.recipient || 'Bupati Kepahiang\nCq. Dinas Pariwisata, Pemuda dan Olahraga\ndi - \n   Kepahiang'
  );
  const [content, setContent] = useState(
    initialLetter?.content ||
      `<p>Dengan hormat,</p><p>Sehubungan dengan pelaksanaan agenda kegiatan pembinaan dan pengembangan prestasi olahraga di Kabupaten Kepahiang, bersama ini kami sampaikan permohonan...</p><p>Demikian surat ini kami sampaikan, atas perhatian dan kerja sama yang baik kami ucapkan terima kasih.</p>`
  );

  // Signers (max 3 in a row: left, center, right)
  const [signers, setSigners] = useState<SignerItem[]>(
    initialLetter?.signers || [
      {
        name: 'Erwin Agustinus, S.T.',
        position: 'Ketua KONI Kab. Kepahiang',
        identifier: '',
        column: 'right',
        signatureUrl: '',
        stampUrl: '',
      },
    ]
  );

  // Kops & Signers Master data
  const [kops, setKops] = useState<KopData[]>([]);
  const [selectedKopId, setSelectedKopId] = useState<string>(initialLetter?.kopId || '');
  const [activeKopSnapshot, setActiveKopSnapshot] = useState<KopSnapshot | null>(
    initialLetter?.kopSnapshot || null
  );

  const [masterSigners, setMasterSigners] = useState<SignerData[]>([]);
  const [status, setStatus] = useState(initialLetter?.status || 'Draft');

  // Mobile Tabs: 'form' (Data & Isi Surat) vs 'preview' (Pratinjau Kertas Nyata)
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');

  // Modals
  const [isKopModalOpen, setIsKopModalOpen] = useState(false);
  const [isSignerModalOpen, setIsSignerModalOpen] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<{ signerIndex: number; field: 'signatureUrl' | 'stampUrl' } | null>(null);

  const handleOpenSignerMediaGallery = (signerIndex: number, field: 'signatureUrl' | 'stampUrl') => {
    setMediaTarget({ signerIndex, field });
    setIsMediaModalOpen(true);
  };

  // Loading states
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingNumber, setIsFetchingNumber] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  // Load Kops and Master Signers on mount
  useEffect(() => {
    fetchKops();
    fetchSigners();
  }, []);

  const fetchKops = async () => {
    try {
      const res = await fetch('/api/admin/letters/kops');
      const data = await res.json();
      if (data.success && data.data) {
        setKops(data.data);
        if (!selectedKopId) {
          const defaultKop = data.data.find((k: KopData) => k.isDefault) || data.data[0];
          if (defaultKop) {
            setSelectedKopId(defaultKop.id);
            setActiveKopSnapshot(defaultKop);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load kops:', err);
    }
  };

  const fetchSigners = async () => {
    try {
      const res = await fetch('/api/admin/letters/signers');
      const data = await res.json();
      if (data.success && data.data) {
        setMasterSigners(data.data);
      }
    } catch (err) {
      console.error('Failed to load signers:', err);
    }
  };

  // Change Kop Selection
  const handleSelectKop = (kopId: string) => {
    setSelectedKopId(kopId);
    const found = kops.find((k) => k.id === kopId);
    if (found) {
      setActiveKopSnapshot(found);
    }
  };

  // Auto-generate letter number
  const handleGenerateNextNumber = async () => {
    setIsFetchingNumber(true);
    try {
      const year = new Date(letterDate).getFullYear();
      const res = await fetch(`/api/admin/letters/next-number?year=${year}`);
      const data = await res.json();
      if (data.success) {
        setLetterNumber(data.suggestedNumber);
        setSequenceNumber(data.sequenceNumber);
      }
    } catch (err) {
      alert('Gagal mengambil nomor otomatis');
    } finally {
      setIsFetchingNumber(false);
    }
  };

  // Auto-fetch number on new letter if blank
  useEffect(() => {
    if (!isEditing && !letterNumber) {
      handleGenerateNextNumber();
    }
  }, [letterDate]);

  // Signer management
  const handleAddSigner = (column: 'left' | 'center' | 'right') => {
    if (signers.some((s) => s.column === column)) {
      alert(`Kolom ${column} sudah terisi. Anda dapat mengedit atau menghapusnya terlebih dahulu.`);
      return;
    }
    setSigners((prev) => [
      ...prev,
      {
        name: '',
        position: column === 'left' ? 'Sekretaris Umum' : column === 'center' ? 'Mengetahui' : 'Ketua KONI Kab. Kepahiang',
        identifier: '',
        signatureUrl: '',
        stampUrl: '',
        column,
      },
    ]);
  };

  const handleUpdateSigner = (index: number, field: keyof SignerItem, val: any) => {
    setSigners((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleUpdateSignerPartial = (index: number, updatedFields: Partial<SignerItem>) => {
    setSigners((prev) => {
      const copy = [...prev];
      if (copy[index]) {
        copy[index] = { ...copy[index], ...updatedFields };
      }
      return copy;
    });
  };

  const handleUpdateField = (field: string, value: any) => {
    switch (field) {
      case 'letterNumber':
        setLetterNumber(value);
        break;
      case 'place':
        setPlace(value);
        break;
      case 'nature':
        setNature(value);
        break;
      case 'attachments':
        setAttachments(value);
        break;
      case 'subject':
        setSubject(value);
        break;
      case 'recipient':
        setRecipient(value);
        break;
      case 'content':
        setContent(value);
        break;
    }
  };

  const handleUpdateKop = (updatedFields: Partial<KopSnapshot>) => {
    setActiveKopSnapshot((prev) => {
      if (!prev) return null;
      return { ...prev, ...updatedFields };
    });
  };

  const handleApplyMasterSigner = (index: number, masterSignerId: string) => {
    const found = masterSigners.find((s) => s.id === masterSignerId);
    if (!found) return;
    setSigners((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        name: found.name,
        position: found.position,
        identifier: found.identifier || '',
        signatureUrl: found.signatureUrl || '',
        stampUrl: found.stampUrl || '',
      };
      return copy;
    });
  };

  const handleRemoveSigner = (index: number) => {
    setSigners((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUploadSignerAsset = async (
    signerIndex: number,
    field: 'signatureUrl' | 'stampUrl',
    file: File
  ) => {
    const key = `${signerIndex}-${field}`;
    setUploadingTarget(key);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Upload gagal');

      handleUpdateSigner(signerIndex, field, data.url);
    } catch (err: any) {
      alert(err.message || 'Gagal mengunggah berkas');
    } finally {
      setUploadingTarget(null);
    }
  };

  // Save Letter
  const handleSubmit = async (targetStatus: 'Draft' | 'Final') => {
    if (!subject.trim() || !recipient.trim()) {
      alert('Perihal dan Penerima surat wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        paperSize,
        letterNumber,
        sequenceNumber,
        place,
        letterDate,
        nature,
        attachments,
        subject,
        recipient,
        content,
        signers,
        kopId: selectedKopId,
        status: targetStatus,
      };

      const url = isEditing ? `/api/admin/letters/${initialLetter.id}` : '/api/admin/letters';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menyimpan surat');

      router.push('/admin/surat');
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan saat menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* ========================================================= */}
      {/* TOP HEADER CONTROLS (NO PRINT)                            */}
      {/* ========================================================= */}
      <div className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/surat"
            className="p-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition text-slate-600 dark:text-slate-300"
            title="Kembali ke Daftar Surat"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText size={20} className="text-red-600" />
              <span>{isEditing ? `Edit Surat: ${letterNumber || 'Draft'}` : 'Buat Surat Keluar Baru'}</span>
            </h1>
            <p className="text-xs text-slate-500">
              Atur kop, nomor, isi, stempel & tanda tangan (PNG) dengan Live Preview
            </p>
          </div>
        </div>

        {/* Action Buttons & Paper Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Paper Size Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPaperSize('A4')}
              className={`px-3 py-1.5 rounded-lg transition ${
                paperSize === 'A4'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Kertas A4
            </button>
            <button
              type="button"
              onClick={() => setPaperSize('F4')}
              className={`px-3 py-1.5 rounded-lg transition ${
                paperSize === 'F4'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Kertas F4 / Folio
            </button>
          </div>

          {/* Cetak / Print */}
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition shadow-sm"
          >
            <Printer size={16} />
            <span>Cetak / Simpan PDF</span>
          </button>

          {/* Simpan Draft */}
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSubmit('Draft')}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition disabled:opacity-50"
          >
            <Save size={16} />
            <span>Simpan Draft</span>
          </button>

          {/* Simpan & Terbitkan */}
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSubmit('Final')}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            <CheckCircle size={16} />
            <span>{isSaving ? 'Menyimpan...' : 'Terbitkan Surat'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MOBILE TAB SWITCHER (KHUSUS TAMPILAN HP & TABLET < XL)    */}
      {/* ========================================================= */}
      <div className="no-print xl:hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 shadow-xs flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
            mobileTab === 'form'
              ? 'bg-red-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText size={16} />
          <span>Data Surat</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
            mobileTab === 'preview'
              ? 'bg-red-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Eye size={16} />
          <span>Pratinjau ({paperSize})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* MAIN TWO-COLUMN WORKSPACE (FORM LEFT, PREVIEW RIGHT)       */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* SISI KIRI: FORM EDITOR INPUTS (NO PRINT) */}
        <div className={`no-print xl:col-span-5 space-y-6 ${mobileTab === 'form' ? 'block' : 'hidden xl:block'}`}>
          {/* SECTION 1: KOP SURAT */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Building size={16} className="text-red-500" />
                <span>1. Pengaturan Kop Surat</span>
              </span>
              <button
                type="button"
                onClick={() => setIsKopModalOpen(true)}
                className="text-xs text-red-600 hover:underline font-semibold flex items-center gap-1"
              >
                + Kelola Master Kop ({kops.length})
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pilih Template Kop Surat
              </label>
              <select
                value={selectedKopId}
                onChange={(e) => handleSelectKop(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500 font-medium"
              >
                {kops.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name} {k.isDefault ? '(Default Utama)' : ''} {k.caborCode ? `[${k.caborCode}]` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* SECTION 2: METADATA SURAT */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block border-b border-slate-100 dark:border-slate-800 pb-3">
              2. Data & Nomor Surat
            </span>

            {/* Nomor Surat & Auto-Generate */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nomor Surat (Otomatis & Bisa Diedit)
                </label>
                <button
                  type="button"
                  onClick={handleGenerateNextNumber}
                  disabled={isFetchingNumber}
                  className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <RefreshCw size={12} className={isFetchingNumber ? 'animate-spin' : ''} />
                  <span>Ambil Nomor Urut Otomatis</span>
                </button>
              </div>
              <input
                type="text"
                value={letterNumber}
                onChange={(e) => setLetterNumber(e.target.value)}
                placeholder="Contoh: 001/KONI-KPH/X/2026"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-semibold focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Sifat Surat
                </label>
                <select
                  value={nature}
                  onChange={(e) => setNature(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                >
                  <option value="Biasa">Biasa</option>
                  <option value="Penting">Penting</option>
                  <option value="Segera">Segera</option>
                  <option value="Amat Segera">Amat Segera</option>
                  <option value="Rahasia">Rahasia</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lampiran
                </label>
                <input
                  type="text"
                  value={attachments}
                  onChange={(e) => setAttachments(e.target.value)}
                  placeholder="Contoh: - atau 1 Berkas"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tanggal Surat
                </label>
                <input
                  type="date"
                  value={letterDate}
                  onChange={(e) => setLetterDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Perihal / Hal *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Permohonan Rekomendasi Atlet Cabang Olahraga FORKI"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tujuan / Kepada Yth. *
              </label>
              <textarea
                rows={3}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Kepada Yth.&#10;Bupati Kepahiang&#10;di Tempat"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500 outline-none"
                required
              />
            </div>
          </div>

          {/* SECTION 3: ISI SURAT (WYSIWYG + TABEL) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block border-b border-slate-100 dark:border-slate-800 pb-3">
              3. Isi Surat (Teks Tebal, Miring, Garis Bawah & Sisip Tabel)
            </span>

            <LetterRichEditor
              value={content}
              onChange={(val) => setContent(val)}
              placeholder="Tuliskan isi surat secara lengkap..."
            />
          </div>

          {/* SECTION 4: MULTI-SIGNER FLEKSIBEL (MAKS 3 KOLOM) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <UserCheck size={16} className="text-emerald-500 shrink-0" />
                  <span>4. Penandatangan & Stempel</span>
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Maksimal 3 kolom dalam 1 baris surat (Kiri, Tengah, Kanan)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSignerModalOpen(true)}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60 shrink-0"
              >
                <Plus size={13} />
                <span>Master Pejabat ({masterSigners.length})</span>
              </button>
            </div>

            {/* Quick add column buttons */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 text-[11px] font-medium">Tambah Kolom:</span>
              <button
                type="button"
                onClick={() => handleAddSigner('left')}
                disabled={signers.some((s) => s.column === 'left')}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 rounded-lg text-slate-700 dark:text-slate-300 font-medium transition"
              >
                + Kolom Kiri
              </button>
              <button
                type="button"
                onClick={() => handleAddSigner('center')}
                disabled={signers.some((s) => s.column === 'center')}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 rounded-lg text-slate-700 dark:text-slate-300 font-medium transition"
              >
                + Kolom Tengah
              </button>
              <button
                type="button"
                onClick={() => handleAddSigner('right')}
                disabled={signers.some((s) => s.column === 'right')}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 rounded-lg text-slate-700 dark:text-slate-300 font-medium transition"
              >
                + Kolom Kanan
              </button>
            </div>

            {/* List of active signers */}
            <div className="space-y-4 pt-1">
              {signers.map((signer, sIdx) => (
                <div
                  key={sIdx}
                  className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-850 space-y-3.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                        {signer.column === 'left'
                          ? 'Kolom Kiri'
                          : signer.column === 'center'
                          ? 'Kolom Tengah'
                          : 'Kolom Kanan'}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                        Posisi #{sIdx + 1}
                      </span>
                    </div>

                    {/* Quick apply from Master */}
                    <div className="flex items-center gap-1.5">
                      {masterSigners.length > 0 && (
                        <select
                          onChange={(e) => {
                            if (e.target.value) handleApplyMasterSigner(sIdx, e.target.value);
                          }}
                          defaultValue=""
                          className="text-[11px] px-2 py-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-300 outline-none max-w-[150px] truncate"
                        >
                          <option value="" disabled>
                            Pilih dari Master...
                          </option>
                          {masterSigners.map((ms) => (
                            <option key={ms.id} value={ms.id}>
                              {ms.name} ({ms.position})
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveSigner(sIdx)}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded transition"
                        title="Hapus Kolom Ini"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Input Data Pejabat: 2 Kolom + 1 Kolom Bawah (Anti-Desak) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Jabatan Resmi
                      </label>
                      <input
                        type="text"
                        value={signer.position}
                        onChange={(e) => handleUpdateSigner(sIdx, 'position', e.target.value)}
                        placeholder="Contoh: Ketua KONI Kab. Kepahiang"
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Nama Lengkap Pejabat
                      </label>
                      <input
                        type="text"
                        value={signer.name}
                        onChange={(e) => handleUpdateSigner(sIdx, 'name', e.target.value)}
                        placeholder="Contoh: Erwin Agustinus, S.T."
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-red-500 outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        NIP / No. Register / KTA (Opsional)
                      </label>
                      <input
                        type="text"
                        value={signer.identifier || ''}
                        onChange={(e) => handleUpdateSigner(sIdx, 'identifier', e.target.value)}
                        placeholder="Kosongkan jika tidak ada"
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* Thumbnail TTD & Thumbnail CAP dalam 1 Baris (2 Kolom), Bawahnya tombol Galeri (Upload dihapus) */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {/* File TTD */}
                    <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Tanda Tangan (PNG)
                        </span>
                        {signer.signatureUrl && (
                          <button
                            type="button"
                            onClick={() => handleUpdateSigner(sIdx, 'signatureUrl', '')}
                            className="text-[10px] text-red-500 hover:underline font-medium"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      {/* Thumbnail Box */}
                      <div className="w-full h-20 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-center p-1.5 overflow-hidden">
                        {signer.signatureUrl ? (
                          <img src={signer.signatureUrl} alt="" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">[ Belum ada TTD ]</span>
                        )}
                      </div>

                      {/* Tombol Galeri di Bawah Thumbnail */}
                      <button
                        type="button"
                        onClick={() => handleOpenSignerMediaGallery(sIdx, 'signatureUrl')}
                        className="w-full py-1.5 px-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        title="Buka Galeri Media (Tersedia Unggah File)"
                      >
                        <ImageIcon size={13} />
                        <span>{signer.signatureUrl ? 'Ganti TTD' : 'Pilih Galeri'}</span>
                      </button>
                    </div>

                    {/* File Stempel / Cap */}
                    <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          Cap / Stempel (PNG)
                        </span>
                        {signer.stampUrl && (
                          <button
                            type="button"
                            onClick={() => handleUpdateSigner(sIdx, 'stampUrl', '')}
                            className="text-[10px] text-red-500 hover:underline font-medium"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      {/* Thumbnail Box */}
                      <div className="w-full h-20 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-center p-1.5 overflow-hidden">
                        {signer.stampUrl ? (
                          <img src={signer.stampUrl} alt="" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">[ Belum ada Cap ]</span>
                        )}
                      </div>

                      {/* Tombol Galeri di Bawah Thumbnail */}
                      <button
                        type="button"
                        onClick={() => handleOpenSignerMediaGallery(sIdx, 'stampUrl')}
                        className="w-full py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        title="Buka Galeri Media (Tersedia Unggah File)"
                      >
                        <ImageIcon size={13} />
                        <span>{signer.stampUrl ? 'Ganti Cap' : 'Pilih Galeri'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Panel Penyesuaian Posisi & Rotasi TTD & Cap (Drawer / Expander) */}
                  <details className="mt-3 group border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 p-2.5 text-xs">
                    <summary className="font-semibold text-slate-700 dark:text-slate-300 cursor-pointer list-none flex items-center justify-between select-none">
                      <span className="flex items-center gap-1.5">
                        <Sliders size={13} className="text-slate-500" />
                        <span>Penyesuaian Posisi, Ukuran & Rotasi (TTD & Cap)</span>
                      </span>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 group-open:rotate-180 transition-transform">
                        ▼
                      </span>
                    </summary>

                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* TTD Settings */}
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex flex-col gap-2">
                        <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200 flex items-center justify-between">
                          <span>Tanda Tangan</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {signer.sigRotate || 0}° | {Math.round((signer.sigScale || 1) * 100)}%
                          </span>
                        </span>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                            <span>Rotasi TTD</span>
                            <span className="font-mono">{signer.sigRotate || 0}°</span>
                          </div>
                          <input
                            type="range"
                            min="-45"
                            max="45"
                            value={signer.sigRotate || 0}
                            onChange={(e) => handleUpdateSigner(sIdx, 'sigRotate', parseInt(e.target.value))}
                            className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                            <span>Ukuran TTD</span>
                            <span className="font-mono">{Math.round((signer.sigScale || 1) * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="200"
                            value={Math.round((signer.sigScale || 1) * 100)}
                            onChange={(e) => handleUpdateSigner(sIdx, 'sigScale', parseInt(e.target.value) / 100)}
                            className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div>
                            <span className="text-slate-500 block mb-0.5">Geser X (px)</span>
                            <input
                              type="number"
                              value={signer.sigOffsetX || 0}
                              onChange={(e) => handleUpdateSigner(sIdx, 'sigOffsetX', parseInt(e.target.value) || 0)}
                              className="w-full px-1.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-center text-xs"
                            />
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-0.5">Geser Y (px)</span>
                            <input
                              type="number"
                              value={signer.sigOffsetY || 0}
                              onChange={(e) => handleUpdateSigner(sIdx, 'sigOffsetY', parseInt(e.target.value) || 0)}
                              className="w-full px-1.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-center text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Cap Settings */}
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex flex-col gap-2">
                        <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200 flex items-center justify-between">
                          <span>Cap / Stempel</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {signer.stampRotate ?? -12}° | {Math.round((signer.stampScale || 1) * 100)}%
                          </span>
                        </span>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                            <span>Rotasi Cap</span>
                            <span className="font-mono">{signer.stampRotate ?? -12}°</span>
                          </div>
                          <input
                            type="range"
                            min="-45"
                            max="45"
                            value={signer.stampRotate ?? -12}
                            onChange={(e) => handleUpdateSigner(sIdx, 'stampRotate', parseInt(e.target.value))}
                            className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                            <span>Ukuran Cap</span>
                            <span className="font-mono">{Math.round((signer.stampScale || 1) * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="200"
                            value={Math.round((signer.stampScale || 1) * 100)}
                            onChange={(e) => handleUpdateSigner(sIdx, 'stampScale', parseInt(e.target.value) / 100)}
                            className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div>
                            <span className="text-slate-500 block mb-0.5">Geser X (px)</span>
                            <input
                              type="number"
                              value={signer.stampOffsetX || 0}
                              onChange={(e) => handleUpdateSigner(sIdx, 'stampOffsetX', parseInt(e.target.value) || 0)}
                              className="w-full px-1.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-center text-xs"
                            />
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-0.5">Geser Y (px)</span>
                            <input
                              type="number"
                              value={signer.stampOffsetY || 0}
                              onChange={(e) => handleUpdateSigner(sIdx, 'stampOffsetY', parseInt(e.target.value) || 0)}
                              className="w-full px-1.5 py-1 border border-slate-200 dark:border-slate-700 rounded text-center text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SISI KANAN: LIVE PAPER PREVIEW (PRINT AREA) */}
        <div className={`xl:col-span-7 sticky top-4 print:!block ${mobileTab === 'preview' ? 'block' : 'hidden xl:block'}`}>
          <div className="no-print flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pratinjau Kertas Nyata (Ukuran: {paperSize})
            </span>
            <span className="text-xs text-slate-400">
              Hasil cetak 100% presisi sesuai tampilan ini
            </span>
          </div>

          <LetterPaperPreview
            paperSize={paperSize}
            letterNumber={letterNumber}
            place={place}
            letterDate={letterDate}
            nature={nature}
            attachments={attachments}
            subject={subject}
            recipient={recipient}
            content={content}
            signers={signers}
            kop={activeKopSnapshot}
            onUpdateField={handleUpdateField}
            onUpdateSigner={handleUpdateSignerPartial}
            onUpdateKop={handleUpdateKop}
          />
        </div>
      </div>

      {/* Modals */}
      <KopManagerModal
        isOpen={isKopModalOpen}
        onClose={() => setIsKopModalOpen(false)}
        kops={kops}
        onRefresh={() => {
          fetchKops();
        }}
      />

      <SignerManagerModal
        isOpen={isSignerModalOpen}
        onClose={() => setIsSignerModalOpen(false)}
        signers={masterSigners}
        onRefresh={() => {
          fetchSigners();
        }}
      />

      {/* Media Gallery Picker for Signers */}
      <MediaGalleryModal
        isOpen={isMediaModalOpen}
        onClose={() => {
          setIsMediaModalOpen(false);
          setMediaTarget(null);
        }}
        mode="thumbnail"
        onSelect={(result) => {
          if (mediaTarget) {
            handleUpdateSigner(mediaTarget.signerIndex, mediaTarget.field, result.url);
          }
          setIsMediaModalOpen(false);
          setMediaTarget(null);
        }}
      />
    </div>
  );
}

