'use client';

import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Upload, UserCheck, AlertCircle, Stamp, Image as ImageIcon, Check } from 'lucide-react';
import { MediaGalleryModal } from '@/components/admin/MediaGalleryModal';

export interface SignerData {
  id: string;
  name: string;
  position: string;
  identifier?: string | null;
  signatureUrl?: string | null;
  stampUrl?: string | null;
  caborCode?: string | null;
}

interface SignerManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  signers: SignerData[];
  onRefresh: () => void;
}

export default function SignerManagerModal({
  isOpen,
  onClose,
  signers,
  onRefresh,
}: SignerManagerModalProps) {
  const [editingSigner, setEditingSigner] = useState<Partial<SignerData> | null>(null);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'signatureUrl' | 'stampUrl' | null>(null);

  if (!isOpen) return null;

  const handleOpenMediaGallery = (target: 'signatureUrl' | 'stampUrl') => {
    setMediaTarget(target);
    setIsMediaModalOpen(true);
  };

  const handleStartNew = () => {
    setEditingSigner({
      name: '',
      position: '',
      identifier: '',
      signatureUrl: null,
      stampUrl: null,
      caborCode: '',
    });
    setErrorMsg('');
  };

  const handleUploadImage = async (field: 'signatureUrl' | 'stampUrl', file: File) => {
    setIsUploading(field);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Upload gagal');

      setEditingSigner((prev) => (prev ? { ...prev, [field]: data.url } : null));
    } catch (err: any) {
      alert(err.message || 'Gagal mengunggah gambar');
    } finally {
      setIsUploading(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSigner) return;

    if (!editingSigner.name?.trim() || !editingSigner.position?.trim()) {
      setErrorMsg('Nama dan Jabatan wajib diisi.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    try {
      const isUpdate = Boolean(editingSigner.id);
      const url = isUpdate ? `/api/admin/letters/signers/${editingSigner.id}` : '/api/admin/letters/signers';
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSigner),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menyimpan penandatangan');

      setEditingSigner(null);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus pejabat penandatangan ini dari master?')) return;
    try {
      const res = await fetch(`/api/admin/letters/signers/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menghapus');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <UserCheck size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Master Pejabat & Tanda Tangan / Cap
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simpan data penandatangan, file PNG tanda tangan, dan file PNG stempel/cap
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {editingSigner ? (
            /* Form Edit / Tambah */
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                  {editingSigner.id ? 'Edit Data Penandatangan' : 'Tambah Penandatangan Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSigner(null)}
                  className="text-xs text-slate-500 hover:text-slate-700 underline"
                >
                  Batal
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
                    Nama Lengkap & Gelar *
                  </label>
                  <input
                    type="text"
                    value={editingSigner.name || ''}
                    onChange={(e) => setEditingSigner({ ...editingSigner, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Contoh: Erwin Agustinus, S.T."
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Jabatan Resmi *
                  </label>
                  <input
                    type="text"
                    value={editingSigner.position || ''}
                    onChange={(e) => setEditingSigner({ ...editingSigner, position: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Contoh: Ketua KONI Kab. Kepahiang / Sekretaris Umum"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    NIP / NIK / No. KTA (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editingSigner.identifier || ''}
                    onChange={(e) => setEditingSigner({ ...editingSigner, identifier: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Contoh: NIP. 1980... / KTA: KPH-001"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cabor (Opsional jika pengurus cabor)
                  </label>
                  <input
                    type="text"
                    value={editingSigner.caborCode || ''}
                    onChange={(e) => setEditingSigner({ ...editingSigner, caborCode: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Contoh: FORKI / KONI"
                  />
                </div>
              </div>

              {/* Upload PNG TTD & Stempel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* PNG TTD */}
                <div className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                    Berkas Tanda Tangan (PNG Transparan)
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center p-1 overflow-hidden shrink-0">
                      {editingSigner.signatureUrl ? (
                        <img src={editingSigner.signatureUrl} alt="" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenMediaGallery('signatureUrl')}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <ImageIcon size={14} />
                          <span>Pilih Galeri</span>
                        </button>
                        <label className="cursor-pointer px-2.5 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-600 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition">
                          <Upload size={14} />
                          <span>{isUploading === 'signatureUrl' ? 'Mengunggah...' : 'Upload Baru'}</span>
                          <input
                            type="file"
                            accept="image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage('signatureUrl', file);
                            }}
                          />
                        </label>
                      </div>
                      {editingSigner.signatureUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingSigner({ ...editingSigner, signatureUrl: null })}
                          className="text-[11px] text-red-500 hover:underline text-left"
                        >
                          Hapus tanda tangan
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* PNG Cap/Stempel */}
                <div className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                    Berkas Cap / Stempel (PNG Transparan)
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center p-1 overflow-hidden shrink-0">
                      {editingSigner.stampUrl ? (
                        <img src={editingSigner.stampUrl} alt="" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-400">Kosong</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenMediaGallery('stampUrl')}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <ImageIcon size={14} />
                          <span>Pilih Galeri</span>
                        </button>
                        <label className="cursor-pointer px-2.5 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-600 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition">
                          <Upload size={14} />
                          <span>{isUploading === 'stampUrl' ? 'Mengunggah...' : 'Upload Baru'}</span>
                          <input
                            type="file"
                            accept="image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage('stampUrl', file);
                            }}
                          />
                        </label>
                      </div>
                      {editingSigner.stampUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingSigner({ ...editingSigner, stampUrl: null })}
                          className="text-[11px] text-red-500 hover:underline text-left"
                        >
                          Hapus cap / stempel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Preview Box of Signature + Stamp */}
              {(editingSigner.signatureUrl || editingSigner.stampUrl) && (
                <div className="mt-2 p-4 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-300 dark:border-slate-700 text-center">
                  <p className="text-[11px] font-semibold text-slate-500 mb-2 uppercase tracking-wide">
                    Pratinjau Tanda Tangan & Cap Bertumpuk:
                  </p>
                  <div className="relative w-44 h-24 mx-auto my-1 flex items-center justify-center bg-white rounded border border-slate-200">
                    {editingSigner.signatureUrl && (
                      <img
                        src={editingSigner.signatureUrl}
                        alt="TTD"
                        className="max-h-20 max-w-[150px] object-contain relative z-10"
                      />
                    )}
                    {editingSigner.stampUrl && (
                      <img
                        src={editingSigner.stampUrl}
                        alt="Cap"
                        className="absolute w-24 h-24 object-contain left-2 top-0 mix-blend-multiply opacity-90 z-20 pointer-events-none"
                      />
                    )}
                  </div>
                  <p className="font-bold underline text-xs text-slate-900 dark:text-white mt-1">
                    {editingSigner.name || '(Nama Pejabat)'}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{editingSigner.position}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingSigner(null)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Data Pejabat'}
                </button>
              </div>
            </form>
          ) : (
            /* List View */
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500">
                  Tersedia <strong className="text-slate-800 dark:text-slate-200">{signers.length}</strong> pejabat penandatangan tersimpan.
                </p>
                <button
                  onClick={handleStartNew}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition shadow-sm"
                >
                  <Plus size={16} />
                  <span>Tambah Pejabat</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {signers.map((signer) => (
                  <div
                    key={signer.id}
                    className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-700 transition flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {signer.name}
                        </h4>
                        {signer.caborCode && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700">
                            {signer.caborCode}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                        {signer.position}
                      </p>
                      {signer.identifier && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {signer.identifier}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 ${
                            signer.signatureUrl
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span>TTD:</span>
                          {signer.signatureUrl ? (
                            <Check size={13} className="text-emerald-600 dark:text-emerald-400 stroke-[3]" />
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 ${
                            signer.stampUrl
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span>Cap:</span>
                          {signer.stampUrl ? (
                            <Check size={13} className="text-emerald-600 dark:text-emerald-400 stroke-[3]" />
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setEditingSigner(signer)}
                        className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition text-xs font-semibold flex items-center gap-1"
                        title="Edit Pejabat"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(signer.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                        title="Hapus"
                      >
                        <Trash2 size={14} />
                      </button>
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
            setEditingSigner((prev) => (prev ? { ...prev, [mediaTarget]: result.url } : null));
          }
          setIsMediaModalOpen(false);
          setMediaTarget(null);
        }}
      />
    </div>
  );
}

