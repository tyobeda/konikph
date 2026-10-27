'use client';

import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  ExternalLink,
  User,
  CreditCard,
  FileText,
  GraduationCap,
  Award,
  CheckCircle2,
  Calendar,
  MapPin,
  Phone,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { AthleteCompletenessBadge } from '@/components/admin/AthleteCompletenessBadge';

interface AthleteDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  athlete: any;
  participation?: any; // If viewing in context of an event
  eventName?: string;
  year?: number | string;
}

export function AthleteDossierModal({
  isOpen,
  onClose,
  athlete,
  participation,
  eventName = 'Porprov',
  year = 2026,
}: AthleteDossierModalProps) {
  const [activeDocTab, setActiveDocTab] = useState<'ktp' | 'kk' | 'studentCard' | 'schoolLetter'>('ktp');

  if (!isOpen || !athlete) return null;

  const calculateAge = (date: any) => {
    if (!date) return '-';
    const birth = new Date(date);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
      age--;
    }
    return `${age} Tahun`;
  };

  const handlePrint = () => {
    window.print();
  };

  // Determine current active document URL
  const getDocUrl = () => {
    switch (activeDocTab) {
      case 'ktp':
        return athlete.ktpDoc;
      case 'kk':
        return athlete.kkDoc;
      case 'studentCard':
        return athlete.studentCardDoc;
      case 'schoolLetter':
        return athlete.schoolLetterDoc;
      default:
        return athlete.ktpDoc;
    }
  };

  const activeDocUrl = getDocUrl();
  const isPdf = activeDocUrl?.toLowerCase().endsWith('.pdf');

  // Categories list
  const categories: string[] = participation?.categories || athlete.participations?.[0]?.categories || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-5xl w-full my-auto shadow-2xl border border-gray-150 dark:border-gray-800 flex flex-col max-h-[95vh] overflow-hidden">
        
        {/* HEADER MODAL (Screen Only) */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0 bg-gray-50/80 dark:bg-gray-850 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-orange-100 dark:bg-orange-950/60 text-[#F26522] rounded-md">
                  {eventName} {year}
                </span>
                <span className="text-xs text-gray-400 font-bold">•</span>
                <span className="text-xs text-gray-500 font-semibold">{athlete.caborName}</span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white leading-tight">
                Berkas Digital Atlet: {athlete.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold rounded-xl hover:opacity-90 transition-all shadow-xs cursor-pointer"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Cetak Lembar Verifikasi</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200/60 dark:hover:bg-gray-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* PRINTABLE / DOSSIER CONTENT */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1 print:p-0 print:overflow-visible">
          
          {/* KOP SURAT RESMI (Tampil di cetak & layar) */}
          <div className="border-b-2 border-gray-900 dark:border-white pb-4 mb-4 text-center">
            <div className="flex items-center justify-center gap-4">
              <div className="w-14 h-14 rounded-full bg-red-600 text-white font-black flex items-center justify-center text-xs shadow-sm">
                KONI
              </div>
              <div className="text-center">
                <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-gray-900 dark:text-white">
                  KOMITE OLAHRAGA NASIONAL INDONESIA (KONI)
                </h3>
                <h4 className="text-xs sm:text-sm font-extrabold uppercase text-[#F26522]">
                  KABUPATEN KEPAHIANG - PROVINSI BENGKULU
                </h4>
                <p className="text-[10px] text-gray-500 print:text-black">
                  Sekretariat: GOR Tebat Monok, Jl. Lintas Kepahiang - Curup, Kabupaten Kepahiang
                </p>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-300 text-xs font-extrabold uppercase tracking-widest text-gray-800 dark:text-gray-200">
              LEMBAR VERIFIKASI PEMBERKASAN ATLET RESMI ({eventName.toUpperCase()} {year})
            </div>
          </div>

          {/* BIODATA + FOTO 2:3 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
            
            {/* Foto 2:3 Atlet */}
            <div className="md:col-span-1 flex flex-col items-center text-center">
              <div className="w-36 h-48 rounded-2xl overflow-hidden bg-slate-100 border-2 border-gray-300 dark:border-gray-700 shadow-md">
                {athlete.photo ? (
                  <img
                    src={athlete.photo}
                    alt={athlete.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                    <User size={48} />
                    <span className="text-[10px] font-bold mt-1">Foto 2:3</span>
                  </div>
                )}
              </div>
              <div className="mt-2.5">
                <div className="text-xs font-black text-gray-900 dark:text-white">{athlete.name}</div>
                <div className="text-[11px] font-mono text-gray-500">{athlete.nik ? `NIK: ${athlete.nik}` : 'NIK: Belum diisi'}</div>
                <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                  {athlete.caborName || 'Umum'}
                </span>
                <div className="mt-2">
                  <AthleteCompletenessBadge athlete={athlete} size="sm" align="center" />
                </div>
              </div>
            </div>

            {/* Tabel Data Diri */}
            <div className="md:col-span-3 space-y-3">
              <table className="w-full text-xs text-left">
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500 w-36">Nama Lengkap</td>
                    <td className="py-1.5 font-extrabold text-gray-900 dark:text-white">: {athlete.name}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">NIK KTP / KIA</td>
                    <td className="py-1.5 font-mono font-bold text-gray-900 dark:text-white">
                      : {athlete.nik || <span className="text-gray-400 italic font-sans">Belum diisi</span>}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Jenis Kelamin</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">: {athlete.gender || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Tempat, Tanggal Lahir</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      : {athlete.birthPlace || athlete.birthDate
                        ? `${athlete.birthPlace || '-'}, ${athlete.birthDate
                            ? new Date(athlete.birthDate).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })
                            : '-'} (${calculateAge(athlete.birthDate)})`
                        : <span className="text-gray-400 italic">Belum diisi</span>}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Cabang Olahraga</td>
                    <td className="py-1.5 font-bold text-[#F26522]">: {athlete.caborName} ({athlete.caborCode})</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Nomor Perlombaan</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      : {categories.length > 0 ? (
                        <div className="inline-flex flex-wrap gap-1 align-middle">
                          {categories.map((c, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold rounded-md text-[11px]"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Belum ditentukan</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Status Pendidikan</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">
                      : {athlete.isStudent ? `Pelajar (${athlete.schoolName || 'Nama sekolah belum diisi'})` : 'Umum / Bukan Pelajar'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Alamat Domisili</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">: {athlete.address}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-bold text-gray-500">Kontak WhatsApp</td>
                    <td className="py-1.5 font-semibold text-gray-800 dark:text-gray-200">: {athlete.phone || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* DOKUMEN DIGITAL VIEWER (Screen Only) */}
          <div className="print:hidden space-y-4 pt-4 border-t border-gray-150 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
                <FileText size={16} className="text-[#F26522]" />
                <span>Lampiran Berkas Dokumen Digital</span>
              </h4>

              {activeDocUrl && (
                <a
                  href={activeDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink size={13} />
                  <span>Buka di Tab Baru</span>
                </a>
              )}
            </div>

            {/* Document Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveDocTab('ktp')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                  activeDocTab === 'ktp'
                    ? 'bg-[#F26522] text-white shadow-xs'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                <CreditCard size={14} />
                <span>KTP / KIA</span>
                {athlete.ktpDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveDocTab('kk')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                  activeDocTab === 'kk'
                    ? 'bg-[#F26522] text-white shadow-xs'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                <FileText size={14} />
                <span>Kartu Keluarga (KK)</span>
                {athlete.kkDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
              </button>

              {athlete.isStudent && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveDocTab('studentCard')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                      activeDocTab === 'studentCard'
                        ? 'bg-[#F26522] text-white shadow-xs'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    <GraduationCap size={14} />
                    <span>Kartu Pelajar</span>
                    {athlete.studentCardDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDocTab('schoolLetter')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                      activeDocTab === 'schoolLetter'
                        ? 'bg-[#F26522] text-white shadow-xs'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    <Building size={14} />
                    <span>Surat dari Sekolah</span>
                    {athlete.schoolLetterDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
                  </button>
                </>
              )}
            </div>

            {/* Document Preview Box */}
            <div className="w-full min-h-[380px] max-h-[500px] bg-slate-100 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center justify-center overflow-hidden relative">
              {activeDocUrl ? (
                isPdf ? (
                  <iframe
                    src={activeDocUrl}
                    className="w-full h-[480px] rounded-2xl border-0"
                    title="Pratinjau Dokumen PDF"
                  />
                ) : (
                  <img
                    src={activeDocUrl}
                    alt="Lampiran Dokumen"
                    className="max-h-[480px] max-w-full object-contain p-2"
                  />
                )
              ) : (
                <div className="text-center p-8 text-gray-400">
                  <FileText size={40} className="mx-auto mb-2 opacity-40" />
                  <p className="text-xs font-bold">Dokumen ini belum diunggah</p>
                </div>
              )}
            </div>
          </div>

          {/* TANDA TANGAN VERIFIKATOR (Print Only) */}
          <div className="hidden print:grid grid-cols-2 gap-8 pt-10 text-center text-xs">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Pengurus Cabang Olahraga {athlete.caborName}</p>
              <div className="h-20"></div>
              <p className="font-bold underline">( ............................................ )</p>
              <p className="text-[10px]">Ketua / Sekretaris Cabor</p>
            </div>
            <div>
              <p>Kepahiang, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <p className="font-bold">Tim Verifikator KONI Kepahiang</p>
              <div className="h-20"></div>
              <p className="font-bold underline">( ............................................ )</p>
              <p className="text-[10px]">Verifikator Berkas Porprov</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
