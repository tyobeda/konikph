'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  FolderCheck,
  ChevronRight,
  ArrowLeft,
  Printer,
  User,
  CreditCard,
  FileText,
  GraduationCap,
  Building,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { getAthleteById, getCaborDossierData } from '@/actions/athlete';
import { AthleteCompletenessBadge } from '@/components/admin/AthleteCompletenessBadge';

export default function AthleteFilePage() {
  const params = useParams();

  const eventName = (params.event as string) || 'Porprov';
  const yearStr = (params.year as string) || '2026';
  const caborParam = (params.cabor as string) || '';
  const fileId = (params.fileId as string) || '';

  const [athlete, setAthlete] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeDocTab, setActiveDocTab] = useState<'ktp' | 'kk' | 'studentCard' | 'schoolLetter'>('ktp');

  useEffect(() => {
    async function loadAthlete() {
      if (!fileId) return;
      setLoading(true);
      try {
        const res = await getAthleteById(fileId);
        if (res.success && res.athlete) {
          setAthlete(res.athlete);
        }
      } catch (err) {
        console.error('Error loading athlete file:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAthlete();
  }, [fileId]);

  if (loading) {
    return (
      <div className="p-12 text-center text-xs font-bold text-gray-500">
        <div className="w-6 h-6 border-2 border-[#F26522] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span>Memuat Berkas Digital Atlet...</span>
      </div>
    );
  }

  if (!athlete) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm font-bold text-red-500">Berkas atlet tidak ditemukan.</p>
        <Link
          href={`/admin/atlet/${encodeURIComponent(eventName)}/${yearStr}/${encodeURIComponent(caborParam)}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft size={14} />
          <span>Kembali ke Berkas Cabor</span>
        </Link>
      </div>
    );
  }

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
  const participation = athlete.participations?.find(
    (p: any) => p.event?.name?.toLowerCase() === eventName.toLowerCase()
  ) || athlete.participations?.[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      {/* BREADCRUMB */}
      <div className="bg-white dark:bg-gray-900 px-4 py-3 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-1.5 font-bold text-gray-600 dark:text-gray-300">
          <Link href="/admin/atlet" className="hover:text-[#F26522] flex items-center gap-1">
            <FolderCheck size={14} className="text-[#F26522]" />
            <span>Root</span>
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <Link href={`/admin/atlet`} className="text-[#F26522]">
            {eventName}
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span>{yearStr}</span>
          <ChevronRight size={14} className="text-gray-400" />
          <Link
            href={`/admin/atlet/${encodeURIComponent(eventName)}/${yearStr}/${encodeURIComponent(caborParam)}`}
            className="hover:text-[#F26522]"
          >
            {athlete.caborName}
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-gray-900 dark:text-white font-extrabold">{athlete.name} (File)</span>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:opacity-90 transition-all cursor-pointer"
        >
          <Printer size={13} />
          <span>Cetak Lembar Verifikasi</span>
        </button>
      </div>

      {/* BACK BUTTON (Screen Only) */}
      <div className="print:hidden">
        <Link
          href={`/admin/atlet/${encodeURIComponent(eventName)}/${yearStr}/${encodeURIComponent(caborParam)}`}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Berkas Kontingen {athlete.caborName}</span>
        </Link>
      </div>

      {/* DOSSIER CARD */}
      <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-150 dark:border-gray-800 shadow-xl space-y-6 print:border-none print:shadow-none print:p-0">
        
        {/* KOP RESMI */}
        <div className="border-b-2 border-gray-900 dark:border-white pb-4 text-center">
          <div className="flex items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-full bg-red-600 text-white font-black flex items-center justify-center text-xs shadow-sm">
              KONI
            </div>
            <div className="text-center">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-gray-900 dark:text-white">
                KOMITE OLAHRAGA NASIONAL INDONESIA (KONI)
              </h2>
              <h3 className="text-xs sm:text-sm font-extrabold uppercase text-[#F26522]">
                KABUPATEN KEPAHIANG - PROVINSI BENGKULU
              </h3>
              <p className="text-[10px] text-gray-500">
                GOR Tebat Monok, Jl. Lintas Kepahiang - Curup, Kabupaten Kepahiang
              </p>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-300 text-xs font-extrabold uppercase tracking-widest text-gray-800 dark:text-gray-200">
            LEMBAR VERIFIKASI PEMBERKASAN ATLET RESMI ({eventName.toUpperCase()} {yearStr})
          </div>
        </div>

        {/* DATA UTAMA & FOTO 2:3 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
          <div className="md:col-span-1 flex flex-col items-center text-center">
            <div className="w-36 h-48 rounded-2xl overflow-hidden bg-slate-100 border-2 border-gray-300 dark:border-gray-700 shadow-md">
              {athlete.photo ? (
                <img src={athlete.photo} alt={athlete.name} className="w-full h-full object-cover" />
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
              <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-100 text-emerald-700">
                {athlete.caborName || 'Umum'}
              </span>
              <div className="mt-2">
                <AthleteCompletenessBadge athlete={athlete} size="sm" align="center" />
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <table className="w-full text-xs text-left">
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <tr>
                  <td className="py-2 font-bold text-gray-500 w-40">Nama Lengkap</td>
                  <td className="py-2 font-black text-gray-900 dark:text-white">: {athlete.name}</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">NIK KTP / KIA</td>
                  <td className="py-2 font-mono font-bold text-gray-900 dark:text-white">
                    : {athlete.nik || <span className="text-gray-400 italic font-sans">Belum diisi</span>}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Jenis Kelamin</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">: {athlete.gender || '-'}</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Tempat, Tanggal Lahir</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">
                    : {athlete.birthPlace || athlete.birthDate
                      ? `${athlete.birthPlace || '-'}, ${athlete.birthDate
                          ? new Date(athlete.birthDate).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '-'}`
                      : <span className="text-gray-400 italic">Belum diisi</span>}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Cabang Olahraga</td>
                  <td className="py-2 font-bold text-[#F26522]">: {athlete.caborName} ({athlete.caborCode})</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Nomor Perlombaan</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">
                    : {participation?.categories?.length > 0 ? (
                      <div className="inline-flex flex-wrap gap-1 align-middle">
                        {participation.categories.map((c: string, i: number) => (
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
                  <td className="py-2 font-bold text-gray-500">Status Pendidikan</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">
                    : {athlete.isStudent ? `Pelajar (${athlete.schoolName || '-'})` : 'Umum / Bukan Pelajar'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Alamat Domisili</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">: {athlete.address}</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-gray-500">Kontak WhatsApp</td>
                  <td className="py-2 font-semibold text-gray-800 dark:text-gray-200">: {athlete.phone || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* DIGITAL ATTACHMENT VIEWER (Screen Only) */}
        <div className="space-y-4 pt-6 border-t border-gray-150 dark:border-gray-800 print:hidden">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
              <FileText size={16} className="text-[#F26522]" />
              <span>Lampiran Berkas Digital</span>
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

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveDocTab('ktp')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                activeDocTab === 'ktp' ? 'bg-[#F26522] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <CreditCard size={14} />
              <span>KTP / KIA</span>
              {athlete.ktpDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
            </button>

            <button
              onClick={() => setActiveDocTab('kk')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                activeDocTab === 'kk' ? 'bg-[#F26522] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <FileText size={14} />
              <span>Kartu Keluarga (KK)</span>
              {athlete.kkDoc && <CheckCircle2 size={12} className="text-emerald-400" />}
            </button>

            {athlete.isStudent && (
              <>
                <button
                  onClick={() => setActiveDocTab('studentCard')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                    activeDocTab === 'studentCard' ? 'bg-[#F26522] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <GraduationCap size={14} />
                  <span>Kartu Pelajar</span>
                </button>
                <button
                  onClick={() => setActiveDocTab('schoolLetter')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                    activeDocTab === 'schoolLetter' ? 'bg-[#F26522] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <Building size={14} />
                  <span>Surat Sekolah</span>
                </button>
              </>
            )}
          </div>

          <div className="w-full min-h-[400px] max-h-[550px] bg-slate-100 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center justify-center overflow-hidden">
            {activeDocUrl ? (
              isPdf ? (
                <iframe src={activeDocUrl} className="w-full h-[520px] rounded-2xl border-0" title="PDF Document" />
              ) : (
                <img src={activeDocUrl} alt="Lampiran" className="max-h-[500px] max-w-full object-contain p-2" />
              )
            ) : (
              <p className="text-xs text-gray-400 font-bold">Berkas belum diunggah</p>
            )}
          </div>
        </div>

        {/* TANDA TANGAN (Print Only) */}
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
  );
}
