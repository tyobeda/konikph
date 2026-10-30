'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Printer,
  Edit2,
  Trash2,
  Building,
  UserCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Archive,
} from 'lucide-react';
import KopManagerModal, { KopData } from '@/components/admin/letters/KopManagerModal';
import SignerManagerModal, { SignerData } from '@/components/admin/letters/SignerManagerModal';
import { formatIndonesianDate } from '@/lib/letters';

export default function AdminSuratPage() {
  const [letters, setLetters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());

  // Master Modals
  const [kops, setKops] = useState<KopData[]>([]);
  const [signers, setSigners] = useState<SignerData[]>([]);
  const [isKopModalOpen, setIsKopModalOpen] = useState(false);
  const [isSignerModalOpen, setIsSignerModalOpen] = useState(false);

  useEffect(() => {
    fetchLetters();
    fetchKops();
    fetchSigners();
  }, [statusFilter, yearFilter]);

  const fetchLetters = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (yearFilter !== 'All') params.append('year', yearFilter);

      const res = await fetch(`/api/admin/letters?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.data) {
        setLetters(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch letters:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchKops = async () => {
    try {
      const res = await fetch('/api/admin/letters/kops');
      const data = await res.json();
      if (data.success && data.data) setKops(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSigners = async () => {
    try {
      const res = await fetch('/api/admin/letters/signers');
      const data = await res.json();
      if (data.success && data.data) setSigners(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLetters();
  };

  const handleDelete = async (id: string, letterNum: string) => {
    if (!confirm(`Hapus surat nomor "${letterNum}"? Data yang dihapus tidak dapat dipulihkan.`)) return;
    try {
      const res = await fetch(`/api/admin/letters/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Gagal menghapus');
      fetchLetters();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <div className="p-2 bg-red-100 dark:bg-red-950/50 text-red-600 rounded-xl">
              <FileText size={22} />
            </div>
            <span>Manajemen Surat Keluar</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Arsip surat resmi KONI Kepahiang & Cabor. Atur Kop, Isi, dan TTD + Cap Stempel PNG presisi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Master Kop */}
          <button
            onClick={() => setIsKopModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            <Building size={15} className="text-red-600" />
            <span>Master Kop ({kops.length})</span>
          </button>

          {/* Master Signer */}
          <button
            onClick={() => setIsSignerModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            <UserCheck size={15} className="text-emerald-600" />
            <span>Master Pejabat & Cap ({signers.length})</span>
          </button>

          {/* Buat Surat Baru */}
          <Link
            href="/admin/surat/buat"
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Plus size={16} />
            <span>Buat Surat Baru</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-96">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor surat, perihal, penerima..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition"
          >
            Cari
          </button>
        </form>

        <div className="flex items-center gap-2 self-end md:self-auto text-xs">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">Semua Status</option>
            <option value="Draft">Draft</option>
            <option value="Final">Final / Diterbitkan</option>
            <option value="Diarsipkan">Diarsipkan</option>
          </select>

          {/* Year Filter */}
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">Semua Tahun</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>
      </div>

      {/* Letters Table / Cards */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Memuat arsip surat...
          </div>
        ) : letters.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
              <FileText size={28} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              Belum Ada Surat Keluar
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Mulai buat surat resmi pertama Anda dengan nomor urut otomatis, kop resmi, dan stempel digital.
            </p>
            <Link
              href="/admin/surat/buat"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm mt-2"
            >
              <Plus size={15} />
              <span>Buat Surat Sekarang</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3.5 px-4">No. Surat & Kertas</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Perihal / Hal</th>
                  <th className="py-3.5 px-4">Tujuan (Kepada)</th>
                  <th className="py-3.5 px-4">Template Kop</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {letters.map((letter) => (
                  <tr key={letter.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs">{letter.letterNumber}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">
                          {letter.paperSize}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {formatIndonesianDate(letter.letterDate)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {letter.subject}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate whitespace-pre-line">
                      {letter.recipient.split('\n')[0]}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {letter.kop?.name || (letter.kopSnapshot as any)?.name || 'Kop Standar'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {letter.status === 'Final' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full">
                          <CheckCircle2 size={12} />
                          Final
                        </span>
                      ) : letter.status === 'Diarsipkan' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                          <Archive size={12} />
                          Diarsipkan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 rounded-full">
                          <Clock size={12} />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/surat/${letter.id}`}
                          className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                          title="Buka & Cetak / Edit"
                        >
                          <Edit2 size={15} />
                        </Link>
                        <button
                          onClick={() => handleDelete(letter.id, letter.letterNumber)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                          title="Hapus Surat"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Master Modals */}
      <KopManagerModal
        isOpen={isKopModalOpen}
        onClose={() => setIsKopModalOpen(false)}
        kops={kops}
        onRefresh={() => {
          fetchKops();
          fetchLetters();
        }}
      />

      <SignerManagerModal
        isOpen={isSignerModalOpen}
        onClose={() => setIsSignerModalOpen(false)}
        signers={signers}
        onRefresh={() => {
          fetchSigners();
        }}
      />
    </div>
  );
}

