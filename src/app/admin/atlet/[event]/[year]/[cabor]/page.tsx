'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  FolderCheck,
  ChevronRight,
  ArrowLeft,
  FileText,
  User,
  Plus,
  Printer,
  Edit,
  Trash2,
  CheckCircle2,
  GraduationCap,
  Trophy,
} from 'lucide-react';
import { getCaborDossierData, getAthletes, getAthleteEvents } from '@/actions/athlete';
import { AthleteFormModal } from '@/components/admin/AthleteFormModal';
import { AthleteDossierModal } from '@/components/admin/AthleteDossierModal';
import { RegisterToEventModal } from '@/components/admin/RegisterToEventModal';
import { AthleteCompletenessBadge } from '@/components/admin/AthleteCompletenessBadge';

export default function CaborDossierPage() {
  const params = useParams();
  const router = useRouter();

  const eventName = (params.event as string) || 'Porprov';
  const yearStr = (params.year as string) || '2026';
  const caborParam = (params.cabor as string) || '';

  const [data, setData] = useState<any>(null);
  const [athletes, setAthletes] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedAthlete, setSelectedAthlete] = useState<any | null>(null);
  const [selectedParticipation, setSelectedParticipation] = useState<any | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, aRes, eRes] = await Promise.all([
        getCaborDossierData(eventName, yearStr, caborParam),
        getAthletes(),
        getAthleteEvents(),
      ]);

      if (cRes.success) {
        setData(cRes);
      }
      if (aRes.success) {
        setAthletes(aRes.athletes || []);
      }
      if (eRes.success) {
        setEvents(eRes.events || []);
      }
    } catch (err) {
      console.error('Failed to load cabor dossier:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventName && yearStr && caborParam) {
      loadData();
    }
  }, [eventName, yearStr, caborParam]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-gray-500 font-bold">
        <div className="w-6 h-6 border-2 border-[#F26522] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span>Memuat berkas kontingen cabor...</span>
      </div>
    );
  }

  if (!data || !data.success) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm font-bold text-red-500">{data?.error || 'Data cabor tidak ditemukan'}</p>
        <Link
          href="/admin/atlet"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft size={14} />
          <span>Kembali ke Berkas Utama</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* BREADCRUMB */}
      <div className="bg-white dark:bg-gray-900 px-4 py-3 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-bold text-gray-600 dark:text-gray-300">
          <Link href="/admin/atlet" className="hover:text-[#F26522] flex items-center gap-1">
            <FolderCheck size={14} className="text-[#F26522]" />
            <span>File Atlet</span>
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-[#F26522]">{eventName}</span>
          <ChevronRight size={14} className="text-gray-400" />
          <span>{yearStr}</span>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="text-gray-900 dark:text-white font-extrabold">{data.caborName}</span>
        </div>

        <code className="text-[11px] font-mono px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">
          {eventName}/{yearStr}/{data.caborCode}/file
        </code>
      </div>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/atlet"
            className="p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950/60 text-[#F26522]">
                {eventName} {yearStr}
              </span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs font-bold text-gray-500">Kode: {data.caborCode}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              Berkas Atlet: {data.caborName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs inline-flex items-center gap-1.5"
          >
            <Trophy size={14} />
            <span>Pilih Atlet Terdaftar</span>
          </button>
          <button
            onClick={() => {
              setSelectedAthlete(null);
              setIsFormModalOpen(true);
            }}
            className="px-4 py-2.5 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-extrabold rounded-xl transition-all shadow-xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Tambah Atlet Baru</span>
          </button>
        </div>
      </div>

      {/* ATHLETE LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.participations.map((entry: any) => {
          const at = entry.athlete;
          return (
            <div
              key={entry.id}
              className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xs hover:border-[#F26522] transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-22 rounded-xl overflow-hidden bg-slate-100 border border-orange-500/30 shrink-0">
                  {at.photo ? (
                    <img src={at.photo} alt={at.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <User size={24} />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-gray-500 truncate">
                      {at.nik ? `NIK: ${at.nik}` : 'NIK: -'}
                    </span>
                    <AthleteCompletenessBadge athlete={at} size="sm" align="right" />
                  </div>

                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white truncate">
                    {at.name}
                  </h3>

                  <div className="text-[11px] text-gray-500">
                    {at.gender || '-'} •{' '}
                    {at.birthPlace || at.birthDate
                      ? `${at.birthPlace || '-'}, ${at.birthDate ? new Date(at.birthDate).toLocaleDateString('id-ID') : '-'}`
                      : 'TTL belum diisi'}
                  </div>

                  {at.isStudent && (
                    <div className="text-[11px] font-semibold text-amber-600 flex items-center gap-1">
                      <GraduationCap size={12} />
                      <span>{at.schoolName}</span>
                    </div>
                  )}

                  {/* Categories */}
                  <div className="pt-1 flex flex-wrap gap-1">
                    {entry.categories?.map((c: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* ACTION LINKS */}
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <Link
                  href={`/admin/atlet/${encodeURIComponent(eventName)}/${yearStr}/${encodeURIComponent(data.caborCode)}/${at.id}`}
                  className="text-xs font-bold text-[#F26522] hover:underline flex items-center gap-1"
                >
                  <FileText size={13} />
                  <span>Lihat Berkas Lengkap (File)</span>
                </Link>

                <button
                  onClick={() => {
                    setSelectedAthlete(at);
                    setSelectedParticipation(entry);
                    setIsDossierModalOpen(true);
                  }}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold rounded-lg transition-all"
                >
                  Pratinjau Cepat
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODALS */}
      <AthleteFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={loadData}
        athlete={selectedAthlete}
        caborList={[{ code: data.caborCode, name: data.caborName }]}
        defaultEventId={data.event?.id}
        defaultCaborCode={data.caborCode}
        defaultCaborName={data.caborName}
      />

      <AthleteDossierModal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        athlete={selectedAthlete}
        participation={selectedParticipation}
        eventName={eventName}
        year={yearStr}
      />

      <RegisterToEventModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccess={loadData}
        athletes={athletes}
        events={events}
        defaultEventId={data.event?.id}
        defaultCaborCode={data.caborCode}
      />
    </div>
  );
}
