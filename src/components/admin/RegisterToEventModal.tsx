'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trophy,
  User,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import { registerAthleteToEvent } from '@/actions/athlete';

interface RegisterToEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  athletes: any[];
  events: any[];
  defaultAthleteId?: string;
  defaultEventId?: string;
  defaultCaborCode?: string;
}

export function RegisterToEventModal({
  isOpen,
  onClose,
  onSuccess,
  athletes,
  events,
  defaultAthleteId,
  defaultEventId,
  defaultCaborCode,
}: RegisterToEventModalProps) {
  const [selectedAthleteId, setSelectedAthleteId] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryInput, setCategoryInput] = useState('');
  const [notes, setNotes] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAthleteId(defaultAthleteId || (athletes[0]?.id || ''));
    setSelectedEventId(defaultEventId || (events[0]?.id || ''));
    setCategories([]);
    setCategoryInput('');
    setNotes('');
    setRegistrationNumber('');
    setErrorMessage(null);
  }, [isOpen, defaultAthleteId, defaultEventId, athletes, events]);

  if (!isOpen) return null;

  const currentAthlete = athletes.find((a) => a.id === selectedAthleteId);

  const handleAddCategory = () => {
    const trimmed = categoryInput.trim();
    if (!trimmed) return;
    if (categories.includes(trimmed)) {
      setCategoryInput('');
      return;
    }
    setCategories((prev) => [...prev, trimmed]);
    setCategoryInput('');
  };

  const handleRemoveCategory = (index: number) => {
    setCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedAthleteId) {
      setErrorMessage('Pilih atlet yang akan didaftarkan!');
      return;
    }

    if (!selectedEventId) {
      setErrorMessage('Pilih event / perlombaan tujuan!');
      return;
    }

    if (categories.length === 0) {
      setErrorMessage('Tambahkan minimal 1 nomor / kategori perlombaan yang diikuti!');
      return;
    }

    if (!currentAthlete) {
      setErrorMessage('Data atlet tidak valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerAthleteToEvent({
        athleteId: selectedAthleteId,
        eventId: selectedEventId,
        caborCode: currentAthlete.caborCode,
        caborName: currentAthlete.caborName,
        categories,
        notes: notes.trim() || undefined,
        registrationNumber: registrationNumber.trim() || undefined,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMessage(res.error || 'Gagal mendaftarkan atlet ke event.');
      }
    } catch (err: any) {
      setErrorMessage(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-xl w-full my-auto shadow-2xl border border-gray-150 dark:border-gray-800 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* HEADER */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-purple-500/10 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-black">
              <Trophy size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white leading-tight">
                Daftarkan Atlet ke Perlombaan Baru
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Gunakan kembali berkas digital atlet yang sudah ada tanpa harus upload ulang.
              </p>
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

        {/* ERROR */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl flex items-start gap-2.5 text-xs font-semibold animate-in fade-in">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* BODY */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Pilih Atlet */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Pilih Atlet Terdaftar <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedAthleteId}
              onChange={(e) => setSelectedAthleteId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs font-bold text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            >
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — NIK: {a.nik} ({a.caborName})
                </option>
              ))}
            </select>
          </div>

          {/* Atlet Preview Card */}
          {currentAthlete && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
              <div className="w-12 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-orange-500/20">
                {currentAthlete.photo ? (
                  <img src={currentAthlete.photo} alt={currentAthlete.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <User size={20} />
                  </div>
                )}
              </div>
              <div className="text-xs space-y-0.5">
                <div className="font-extrabold text-gray-900 dark:text-white">{currentAthlete.name}</div>
                <div className="text-[11px] text-gray-500 font-mono">NIK: {currentAthlete.nik}</div>
                <div className="text-[11px] font-bold text-[#F26522]">{currentAthlete.caborName}</div>
              </div>
            </div>
          )}

          {/* Pilih Event / Perlombaan */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Pilih Event / Kejuaraan <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs font-bold text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} {ev.year} — {ev.fullName || ev.location}
                </option>
              ))}
            </select>
          </div>

          {/* Nomor / Kategori Perlombaan yang Diikuti */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Nomor / Kategori Perlombaan yang Diikuti (Bisa Lebih dari 1) <span className="text-red-500">*</span>
            </label>
            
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
                placeholder="e.g. Tanding Kelas A Putra / Kata Perorangan"
                className="flex-1 px-3.5 py-2 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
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

            <div className="flex flex-wrap gap-2 pt-2">
              {categories.map((c, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-full"
                >
                  <Tag size={11} />
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(idx)}
                    className="text-purple-400 hover:text-purple-600 p-0.5"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {categories.length === 0 && (
                <p className="text-[11px] text-gray-400 italic">
                  Belum ada nomor yang ditambahkan. Masukkan minimal 1 nomor tanding.
                </p>
              )}
            </div>
          </div>

          {/* Nomor Registrasi / ID Kontingen (Opsional) */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
              Nomor Dada / ID Registrasi (Opsional)
            </label>
            <input
              type="text"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="e.g. KPH-PORPROV-042"
              className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            />
          </div>

          {/* Catatan Khusus */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
              Catatan Panitia / Pelatih (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan khusus kesiapan atlet..."
              className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
            />
          </div>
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
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Mendaftarkan...</span>
              </>
            ) : (
              <span>Daftarkan ke Perlombaan</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
