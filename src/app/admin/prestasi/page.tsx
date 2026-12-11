'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Upload,
  Download,
  FileJson,
  Printer,
  Copy,
  Check,
  Trash2,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Users,
  ZoomIn,
  ZoomOut,
  X,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Building,
  UserCheck,
} from 'lucide-react';
import {
  PRESTASI_JSON_TEMPLATE,
  PrestasiReportJson,
  computeRekapData,
  validateAndNormalizePrestasiJson,
} from '@/lib/prestasiReport';
import PrestasiDocumentPreview from '@/components/admin/prestasi/PrestasiDocumentPreview';
import KopManagerModal, { KopData } from '@/components/admin/letters/KopManagerModal';
import SignerManagerModal, { SignerData } from '@/components/admin/letters/SignerManagerModal';

interface SavedReport {
  id: string;
  slug: string;
  title: string;
  shortName: string;
  year: number;
  level: string;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  payload: PrestasiReportJson;
  kopId: string | null;
  signerLeftId: string | null;
  signerRightId: string | null;
  updatedAt: string;
}

export default function AdminPrestasiPage() {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Kop & Signers from Master Surat
  const [kops, setKops] = useState<KopData[]>([]);
  const [signers, setSigners] = useState<SignerData[]>([]);

  // Document Preview State
  const [docType, setDocType] = useState<'rekap' | 'laporan' | 'laporan-all'>('rekap');
  const [selectedCaborIndex, setSelectedCaborIndex] = useState<number>(0);
  const [paperSize, setPaperSize] = useState<'A4' | 'F4'>('A4');
  const [zoom, setZoom] = useState<number>(0.85);

  // Modals
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [isKopModalOpen, setIsKopModalOpen] = useState(false);
  const [isSignerModalOpen, setIsSignerModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [repRes, kopRes, sigRes] = await Promise.all([
        fetch('/api/admin/prestasi'),
        fetch('/api/admin/letters/kops'),
        fetch('/api/admin/letters/signers'),
      ]);
      const [repJson, kopJson, sigJson] = await Promise.all([
        repRes.json(),
        kopRes.json(),
        sigRes.json(),
      ]);

      if (kopJson.success && kopJson.data) setKops(kopJson.data);
      if (sigJson.success && sigJson.data) setSigners(sigJson.data);

      if (repJson.success && repJson.data) {
        setReports(repJson.data);
        if (repJson.data.length > 0 && !activeReportId) {
          setActiveReportId(repJson.data[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load admin prestasi data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshKopsAndSigners = async () => {
    try {
      const [kopRes, sigRes] = await Promise.all([
        fetch('/api/admin/letters/kops'),
        fetch('/api/admin/letters/signers'),
      ]);
      const [kopJson, sigJson] = await Promise.all([kopRes.json(), sigRes.json()]);
      if (kopJson.success && kopJson.data) setKops(kopJson.data);
      if (sigJson.success && sigJson.data) setSigners(sigJson.data);
    } catch (e) {
      console.error(e);
    }
  };

  const activeReport = useMemo(
    () => reports.find((r) => r.id === activeReportId) || reports[0] || null,
    [reports, activeReportId]
  );

  // Live JSON validation preview inside Import Modal
  const parsedPreview = useMemo(() => {
    if (!jsonInput.trim()) return null;
    try {
      const raw = JSON.parse(jsonInput);
      const normalized = validateAndNormalizePrestasiJson(raw);
      const rekap = computeRekapData(normalized);
      return { ok: true as const, normalized, rekap };
    } catch (e: any) {
      return { ok: false as const, error: e.message || 'JSON tidak valid' };
    }
  }, [jsonInput]);

  // Default Kop & Signer lookup
  const activeKop = useMemo(() => {
    if (activeReport?.kopId) {
      const found = kops.find((k) => k.id === activeReport.kopId);
      if (found) return found;
    }
    return kops.find((k) => k.isDefault) || kops[0] || null;
  }, [activeReport, kops]);

  const activeSignerLeft = useMemo(() => {
    if (activeReport?.signerLeftId) {
      const found = signers.find((s) => s.id === activeReport.signerLeftId);
      if (found) return found;
    }
    return (
      signers.find((s) => s.position.toLowerCase().includes('sekretaris')) ||
      signers[1] ||
      null
    );
  }, [activeReport, signers]);

  const activeSignerRight = useMemo(() => {
    if (activeReport?.signerRightId) {
      const found = signers.find((s) => s.id === activeReport.signerRightId);
      if (found) return found;
    }
    return (
      signers.find((s) => s.position.toLowerCase().includes('ketua')) ||
      signers[0] ||
      null
    );
  }, [activeReport, signers]);

  const handleDownloadTemplate = () => {
    const blob = new Blob([JSON.stringify(PRESTASI_JSON_TEMPLATE, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template-laporan-prestasi-koni.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyTemplate = async () => {
    await navigator.clipboard.writeText(JSON.stringify(PRESTASI_JSON_TEMPLATE, null, 2));
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonInput(String(reader.result || ''));
      setImportError(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportSubmit = async (customPayload?: PrestasiReportJson) => {
    setImportError(null);
    setIsImporting(true);
    try {
      const payloadToSend = customPayload ?? (parsedPreview?.ok ? parsedPreview.normalized : null);
      if (!payloadToSend) {
        throw new Error(parsedPreview && !parsedPreview.ok ? parsedPreview.error : 'Masukkan JSON yang valid terlebih dahulu.');
      }

      const res = await fetch('/api/admin/prestasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: payloadToSend,
          isPublished: true,
          kopId: activeKop?.id || null,
          signerLeftId: activeSignerLeft?.id || null,
          signerRightId: activeSignerRight?.id || null,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal mengimpor JSON');

      await fetchAll();
      setActiveReportId(data.data.id);
      setSelectedCaborIndex(0);
      setIsImportOpen(false);
      setJsonInput('');
    } catch (e: any) {
      setImportError(e.message || 'Gagal mengimpor JSON');
    } finally {
      setIsImporting(false);
    }
  };

  const handleUpdateReportMeta = async (
    id: string,
    updates: Partial<{
      isPublished: boolean;
      kopId: string | null;
      signerLeftId: string | null;
      signerRightId: string | null;
    }>
  ) => {
    try {
      const res = await fetch(`/api/admin/prestasi/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setReports((prev) => prev.map((r) => (r.id === id ? data.data : r)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteReport = async (id: string, title: string) => {
    if (!confirm(`Hapus laporan prestasi "${title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/prestasi/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        const next = reports.filter((r) => r.id !== id);
        setReports(next);
        if (activeReportId === id) {
          setActiveReportId(next[0]?.id || null);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportReportJson = (report: SavedReport) => {
    const blob = new Blob([JSON.stringify(report.payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ── Top Header (Hidden when Printing) ── */}
      <div className="print:hidden bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <div className="p-2.5 bg-red-100 dark:bg-red-950/50 text-red-600 rounded-2xl">
              <Trophy size={22} />
            </div>
            <span>Laporan & Rekap Prestasi (Import JSON)</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Impor 1 file JSON untuk langsung mencetak <strong>Rekap Semua Cabor</strong>, <strong>Laporan Per Cabor</strong>, sekaligus memperbarui halaman publik{' '}
            <Link href="/prestasi" target="_blank" className="text-red-600 font-bold hover:underline inline-flex items-center gap-0.5">
              /prestasi <ExternalLink size={11} />
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsKopModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Building size={15} className="text-blue-500" />
            <span>Master Kop</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSignerModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserCheck size={15} className="text-purple-500" />
            <span>Pejabat, TTD & Cap</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTemplateOpen(true)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <FileJson size={15} className="text-amber-500" />
            <span>Lihat Template</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download size={15} className="text-emerald-600" />
            <span>Download Template JSON</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setIsImportOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Upload size={15} />
            <span>Import JSON</span>
          </button>
        </div>
      </div>

      {/* ── Event List Selector (Hidden when Printing) ── */}
      {isLoading ? (
        <div className="print:hidden p-12 text-center text-slate-400 text-sm">
          Memuat data laporan prestasi...
        </div>
      ) : reports.length === 0 ? (
        <div className="print:hidden bg-white dark:bg-[#1E293B] border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center mx-auto">
            <FileJson size={30} />
          </div>
          <div className="max-w-md mx-auto">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Belum Ada Data JSON Prestasi Diimpor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Unduh template JSON, isi data Cabor dan Atlet, lalu impor untuk membuat dokumen Rekap & Laporan resmi sekaligus memperbarui halaman <code className="font-mono">/prestasi</code>.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Upload size={15} />
              <span>Import File JSON</span>
            </button>
            <button
              type="button"
              onClick={() => handleImportSubmit(PRESTASI_JSON_TEMPLATE)}
              disabled={isImporting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Sparkles size={15} className="text-amber-500" />
              <span>Muat Contoh PORPROV X 2026</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="print:hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((rep) => {
              const isActive = activeReport?.id === rep.id;
              const rekap = computeRekapData(rep.payload);
              return (
                <div
                  key={rep.id}
                  onClick={() => {
                    setActiveReportId(rep.id);
                    setSelectedCaborIndex(0);
                  }}
                  className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isActive
                      ? 'bg-red-50/60 dark:bg-red-950/20 border-red-500 ring-2 ring-red-500/20 shadow-sm'
                      : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-800 hover:border-red-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {rep.year} • {rep.level}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rep.isPublished
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}
                      >
                        {rep.isPublished ? 'Publik (/prestasi)' : 'Draf'}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white line-clamp-2">
                      {rep.shortName}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {rekap.totals.totalCabors} Cabor • {rekap.totals.emas} Emas • {rekap.totals.perak} Perak • {rekap.totals.perunggu} Perunggu
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between gap-1 pt-2 border-t border-slate-100 dark:border-slate-800"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => handleUpdateReportMeta(rep.id, { isPublished: !rep.isPublished })}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                      title={rep.isPublished ? 'Sembunyikan dari /prestasi' : 'Tampilkan di /prestasi'}
                    >
                      {rep.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{rep.isPublished ? 'Sembunyikan' : 'Publikasikan'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleExportReportJson(rep)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="Download JSON ini"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReport(rep.id, rep.shortName)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        title="Hapus Laporan"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Document Builder Toolbar & Live Paper Preview ── */}
          {activeReport && (
            <div className="space-y-4">
              {/* Toolbar (Hidden on Print) */}
              <div className="print:hidden bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Doc Type Toggle */}
                  <div className="flex flex-wrap items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setDocType('rekap')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        docType === 'rekap'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <FileSpreadsheet size={15} />
                      <span>1. Rekap Semua Cabor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocType('laporan')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        docType === 'laporan'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Users size={15} />
                      <span>2. Laporan Per Cabor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocType('laporan-all')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        docType === 'laporan-all'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Printer size={15} />
                      <span>3. Gabungan Semua Cabor (1 Cabor/A4)</span>
                    </button>
                  </div>

                  {/* Print & Zoom Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={paperSize}
                      onChange={(e) => setPaperSize(e.target.value as 'A4' | 'F4')}
                      className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="A4">Kertas A4</option>
                      <option value="F4">Kertas F4</option>
                    </select>

                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                        className="p-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
                        title="Perkecil Preview"
                      >
                        <ZoomOut size={14} />
                      </button>
                      <span className="text-xs font-mono font-bold w-11 text-center">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                        className="p-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
                        title="Perbesar Preview"
                      >
                        <ZoomIn size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-red-600 hover:bg-slate-800 dark:hover:bg-red-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer size={15} />
                      <span>Cetak / Simpan PDF</span>
                    </button>
                  </div>
                </div>

                {/* Secondary Config Row: Cabor Picker (if Laporan) + Kop + Signers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {docType === 'laporan' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        Pilih Cabang Olahraga:
                      </label>
                      <select
                        value={selectedCaborIndex}
                        onChange={(e) => setSelectedCaborIndex(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                      >
                        <option value={-1}>Semua Cabor (Multi-Halaman)</option>
                        {activeReport.payload.cabors.map((c, idx) => (
                          <option key={`${c.cabor}-${idx}`} value={idx}>
                            {c.cabor} ({(c.athletes || []).length} atlet)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Kop Surat Resmi:
                    </label>
                    <select
                      value={activeKop?.id || ''}
                      onChange={(e) =>
                        handleUpdateReportMeta(activeReport.id, { kopId: e.target.value || null })
                      }
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="">Default KONI Kepahiang</option>
                      {kops.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Penandatangan Kiri:
                    </label>
                    <select
                      value={activeSignerLeft?.id || ''}
                      onChange={(e) =>
                        handleUpdateReportMeta(activeReport.id, { signerLeftId: e.target.value || null })
                      }
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="">Kosong / Default</option>
                      {signers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.position} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Penandatangan Kanan (+ Cap):
                    </label>
                    <select
                      value={activeSignerRight?.id || ''}
                      onChange={(e) =>
                        handleUpdateReportMeta(activeReport.id, { signerRightId: e.target.value || null })
                      }
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="">Kosong / Default</option>
                      {signers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.position} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Paper Preview Container */}
              <div className="bg-slate-200/70 dark:bg-slate-950/70 p-4 sm:p-8 rounded-3xl overflow-x-auto print:bg-transparent print:p-0 print:overflow-visible">
                <PrestasiDocumentPreview
                  payload={activeReport.payload}
                  docType={docType}
                  selectedCaborIndex={selectedCaborIndex}
                  kop={activeKop}
                  signerLeft={activeSignerLeft}
                  signerRight={activeSignerRight}
                  paperSize={paperSize}
                  zoom={zoom}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* ── MODAL IMPORT JSON ── */}
      {isImportOpen && (
        <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-600 flex items-center justify-center">
                  <Upload size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Import Data Prestasi dari JSON
                  </h3>
                  <p className="text-xs text-slate-500">
                    Unggah file <code className="font-mono">.json</code> atau tempel isi JSON di bawah.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsImportOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="cursor-pointer px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2">
                  <Upload size={14} />
                  <span>Pilih File .json</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setJsonInput(JSON.stringify(PRESTASI_JSON_TEMPLATE, null, 2))}
                  className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                >
                  Isi dengan Contoh Template
                </button>
              </div>

              <textarea
                rows={12}
                value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value);
                  setImportError(null);
                }}
                placeholder='Tempel JSON di sini... { "event": { ... }, "cabors": [ ... ] }'
                className="w-full p-4 text-xs font-mono rounded-2xl bg-slate-900 text-emerald-400 border border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500"
              />

              {/* Live Validation Summary */}
              {parsedPreview && (
                parsedPreview.ok ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        JSON Valid: {parsedPreview.normalized.event.name} ({parsedPreview.normalized.event.year})
                      </p>
                      <p className="mt-0.5 opacity-90">
                        Terdeteksi {parsedPreview.rekap.totals.totalCabors} Cabor • {parsedPreview.rekap.totals.emas} Emas • {parsedPreview.rekap.totals.perak} Perak • {parsedPreview.rekap.totals.perunggu} Perunggu (Total {parsedPreview.rekap.totals.total} medali)
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{parsedPreview.error}</span>
                  </div>
                )
              )}

              {importError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 text-xs font-bold">
                  {importError}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleImportSubmit()}
                disabled={isImporting || !parsedPreview?.ok}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Check size={15} />
                <span>{isImporting ? 'Menyimpan...' : 'Simpan & Buat Dokumen'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL TEMPLATE JSON ── */}
      {isTemplateOpen && (
        <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Template JSON Laporan & Rekap Prestasi
                </h3>
                <p className="text-xs text-slate-500">
                  Struktur tunggal untuk Dokumen Rekap Semua Cabor, Laporan Per Cabor, dan halaman /prestasi.
                </p>
              </div>
              <button
                onClick={() => setIsTemplateOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 text-[11px] font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(PRESTASI_JSON_TEMPLATE, null, 2)}
              </pre>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopyTemplate}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedTemplate ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copiedTemplate ? 'Tersalin!' : 'Salin JSON'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>Download .json</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── MODAL KOP & SIGNER MANAGER ── */}
      <KopManagerModal
        isOpen={isKopModalOpen}
        onClose={() => setIsKopModalOpen(false)}
        kops={kops}
        onRefresh={refreshKopsAndSigners}
      />
      <SignerManagerModal
        isOpen={isSignerModalOpen}
        onClose={() => setIsSignerModalOpen(false)}
        signers={signers}
        onRefresh={refreshKopsAndSigners}
      />
    </div>
  );
}
