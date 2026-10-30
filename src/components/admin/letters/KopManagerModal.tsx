'use client';

import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, CheckCircle2, Upload, Building, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { MediaGalleryModal } from '@/components/admin/MediaGalleryModal';

export interface KopData {
  id: string;
  name: string;
  caborCode?: string | null;
  isDefault: boolean;
  logoLeft?: string | null;
  logoRight?: string | null;
  line1: string;
  line2: string;
  line3?: string | null;
  address: string;
  contact?: string | null;
  borderStyle: string;
}

interface KopManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  kops: KopData[];
  onRefresh: () => void;
}

export default function KopManagerModal({
  isOpen,
  onClose,
  kops,
  onRefresh,
}: KopManagerModalProps) {
  const [editingKop, setEditingKop] = useState<Partial<KopData> | null>(null);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'logoLeft' | 'logoRight' | null>(null);

  if (!isOpen) return null;

  const handleOpenMediaGallery = (target: 'logoLeft' | 'logoRight') => {
    setMediaTarget(target);
    setIsMediaModalOpen(true);
  };

  const handleStartNew = () => {
    setEditingKop({
      name: 'Kop Pengkab Cabor ...',
      caborCode: '',
      isDefault: false,
      logoLeft: '/uploads/1792673968064_t0rm3q.png',
      logoRight: null,
      line1: 'KOMITE OLAHRAGA NASIONAL INDONESIA',
      line2: 'KABUPATEN KEPAHIANG',
      line3: 'PENGURUS KABUPATEN ...',
      address: 'Jl. Pelajar, Kel. Pensiunan, Kec. Kepahiang, Bengkulu 39188',
      contact: 'Email: ... | Telp: 08...',
      borderStyle: 'double',
    });
    setErrorMsg('');
  };

  const handleUploadImage = async (field: 'logoLeft' | 'logoRight', file: File) => {
    setIsUploading(field);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Upload gagal');

      setEditingKop((prev) => (prev ? { ...prev, [field]: data.url } : null));
    } catch (err: any) {
      alert(err.message || 'Gagal mengunggah logo');
    } finally {
      setIsUploading(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingKop) return;

    if (!editingKop.name?.trim() || !editingKop.line1?.trim() || !editingKop.line2?.trim() || !editingKop.address?.trim()) {
      setErrorMsg('Nama template, baris 1 & 2, dan alamat wajib diisi.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    try {
      const isUpdate = Boolean(editingKop.id);
      const url = isUpdate ? `/api/admin/letters/kops/${editingKop.id}` : '/api/admin/letters/kops';
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingKop),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menyimpan kop');

      setEditingKop(null);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus template kop surat ini?')) return;
    try {
      const res = await fetch(`/api/admin/letters/kops/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menghapus');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-xl">
              <Building size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Kelola Template Kop Surat
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atur kop resmi KONI dan berbagai Cabang Olahraga
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {editingKop ? (
            /* Form Edit / Buat Kop Baru */
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                  {editingKop.id ? 'Edit Template Kop' : 'Buat Template Kop Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingKop(null)}
                  className="text-xs text-slate-500 hover:text-slate-700 underline"
                >
                  Batal & Kembali ke Daftar
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Template Kop *
                  </label>
                  <input
                    type="text"
                    value={editingKop.name || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Contoh: Kop Resmi KONI Kepahiang"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kode Cabor (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editingKop.caborCode || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, caborCode: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Contoh: FORKI, PASI, IPSI"
                  />
                </div>
              </div>

              {/* Baris Teks Kop */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Struktur Teks Kop Surat
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Baris 1 (Instansi Atas) *
                  </label>
                  <input
                    type="text"
                    value={editingKop.line1 || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, line1: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="KOMITE OLAHRAGA NASIONAL INDONESIA"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Baris 2 (Nama Daerah / Induk Organisasi) *
                  </label>
                  <input
                    type="text"
                    value={editingKop.line2 || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, line2: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none font-bold text-red-600"
                    placeholder="KABUPATEN KEPAHIANG"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Baris 3 (Nama Cabor / Panitia Pelaksana, Opsional)
                  </label>
                  <input
                    type="text"
                    value={editingKop.line3 || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, line3: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none font-semibold"
                    placeholder="PENGURUS KABUPATEN FORKI KEPAHIANG"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Alamat Lengkap *
                  </label>
                  <input
                    type="text"
                    value={editingKop.address || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, address: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Jl. Pelajar, Kel. Pensiunan, Kec. Kepahiang..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kontak & Website (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editingKop.contact || ''}
                    onChange={(e) => setEditingKop({ ...editingKop, contact: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                    placeholder="Website: konikph.site | Email: konikepahiang@gmail.com"
                  />
                </div>
              </div>

              {/* Upload Logo Kiri & Kanan */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Logo Kiri */}
                <div className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                    Logo Kiri (Logo Utama / KONI / Pemda)
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center overflow-hidden shrink-0 p-1">
                      {editingKop.logoLeft ? (
                        <img src={editingKop.logoLeft} alt="Logo Kiri" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* 1. Pilih dari Galeri */}
                        <button
                          type="button"
                          onClick={() => handleOpenMediaGallery('logoLeft')}
                          className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <ImageIcon size={14} />
                          <span>Pilih Galeri</span>
                        </button>

                        {/* 2. Upload Baru */}
                        <label className="cursor-pointer px-2.5 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-600 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition">
                          <Upload size={14} />
                          <span>{isUploading === 'logoLeft' ? 'Mengunggah...' : 'Upload Baru'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage('logoLeft', file);
                            }}
                          />
                        </label>
                      </div>

                      {editingKop.logoLeft && (
                        <button
                          type="button"
                          onClick={() => setEditingKop({ ...editingKop, logoLeft: null })}
                          className="text-[11px] text-red-500 hover:underline text-left"
                        >
                          Hapus logo kiri
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Logo Kanan */}
                <div className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                    Logo Kanan (Logo Cabor / Tambahan)
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center overflow-hidden shrink-0 p-1">
                      {editingKop.logoRight ? (
                        <img src={editingKop.logoRight} alt="Logo Kanan" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* 1. Pilih dari Galeri */}
                        <button
                          type="button"
                          onClick={() => handleOpenMediaGallery('logoRight')}
                          className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <ImageIcon size={14} />
                          <span>Pilih Galeri</span>
                        </button>

                        {/* 2. Upload Baru */}
                        <label className="cursor-pointer px-2.5 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-600 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition">
                          <Upload size={14} />
                          <span>{isUploading === 'logoRight' ? 'Mengunggah...' : 'Upload Baru'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage('logoRight', file);
                            }}
                          />
                        </label>
                      </div>

                      {editingKop.logoRight && (
                        <button
                          type="button"
                          onClick={() => setEditingKop({ ...editingKop, logoRight: null })}
                          className="text-[11px] text-red-500 hover:underline text-left"
                        >
                          Hapus logo kanan
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Set Default Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={editingKop.isDefault || false}
                  onChange={(e) => setEditingKop({ ...editingKop, isDefault: e.target.checked })}
                  className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Jadikan Template Kop Default Utama (Otomatis terpilih saat buat surat baru)
                </span>
              </label>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingKop(null)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Template Kop'}
                </button>
              </div>
            </form>
          ) : (
            /* List of existing Kops */
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500">
                  Tersedia <strong className="text-slate-800 dark:text-slate-200">{kops.length}</strong> template kop.
                </p>
                <button
                  onClick={handleStartNew}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition shadow-sm"
                >
                  <Plus size={16} />
                  <span>Tambah Template Kop</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {kops.map((kop) => (
                  <div
                    key={kop.id}
                    className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-850 hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-center p-1 shrink-0">
                        {kop.logoLeft ? (
                          <img src={kop.logoLeft} alt="" className="max-h-full max-w-full object-contain" />
                        ) : (
                          <Building className="text-slate-400" size={24} />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                            {kop.name}
                          </h4>
                          {kop.isDefault && (
                            <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full">
                              <CheckCircle2 size={12} />
                              Default Utama
                            </span>
                          )}
                          {kop.caborCode && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded-full">
                              {kop.caborCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                          {kop.line1} - {kop.line2} {kop.line3 ? `(${kop.line3})` : ''}
                        </p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-1">
                          {kop.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      <button
                        onClick={() => setEditingKop(kop)}
                        className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition text-xs flex items-center gap-1"
                        title="Edit Kop"
                      >
                        <Edit2 size={15} />
                        <span>Edit</span>
                      </button>
                      {kops.length > 1 && (
                        <button
                          onClick={() => handleDelete(kop.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                          title="Hapus Kop"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Media Gallery Picker */}
      <MediaGalleryModal
        isOpen={isMediaModalOpen}
        onClose={() => {
          setIsMediaModalOpen(false);
          setMediaTarget(null);
        }}
        mode="thumbnail"
        onSelect={(result) => {
          if (mediaTarget) {
            setEditingKop((prev) => (prev ? { ...prev, [mediaTarget]: result.url } : null));
          }
          setIsMediaModalOpen(false);
          setMediaTarget(null);
        }}
      />
    </div>
  );
}

