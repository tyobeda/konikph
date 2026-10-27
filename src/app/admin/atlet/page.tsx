'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Users,
  FolderCheck,
  Folder,
  FolderOpen,
  FolderPlus,
  FileText,
  User,
  Plus,
  Search,
  Filter,
  Trophy,
  Award,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Edit,
  Trash2,
  Printer,
  ChevronRight,
  Sparkles,
  CreditCard,
  GraduationCap,
  ChevronDown,
  Layers,
  ArrowRight,
  ShieldCheck,
  Settings,
  HelpCircle,
} from 'lucide-react';
import {
  getAthletes,
  getAthleteEvents,
  getEventHierarchyData,
  deleteAthlete,
  removeAthleteFromEvent,
  createAthleteEvent,
  deleteAthleteEvent,
} from '@/actions/athlete';
import { AthleteFormModal } from '@/components/admin/AthleteFormModal';
import { AthleteDossierModal } from '@/components/admin/AthleteDossierModal';
import { RegisterToEventModal } from '@/components/admin/RegisterToEventModal';
import { AthleteCompletenessBadge } from '@/components/admin/AthleteCompletenessBadge';
import { ConfirmSuspendModal as ConfirmModal } from '@/components/ConfirmSuspendModal';

export default function AdminAtletPage() {
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'master' | 'events'>('hierarchy');

  // Hierarchy Explorer States
  const [selectedEventName, setSelectedEventName] = useState('Porprov');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedCaborCode, setSelectedCaborCode] = useState<string | null>(null);

  // Data states
  const [hierarchyData, setHierarchyData] = useState<any>(null);
  const [athletes, setAthletes] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [allCaborList, setAllCaborList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCabor, setFilterCabor] = useState('all');
  const [filterStudent, setFilterStudent] = useState<'all' | 'student' | 'non-student'>('all');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingAthlete, setEditingAthlete] = useState<any | null>(null);

  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [viewingAthlete, setViewingAthlete] = useState<any | null>(null);
  const [viewingParticipation, setViewingParticipation] = useState<any | null>(null);

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registeringAthleteId, setRegisteringAthleteId] = useState<string | undefined>(undefined);

  // Deletion modals
  const [deletingAthlete, setDeletingAthlete] = useState<any | null>(null);
  const [removingParticipation, setRemovingParticipation] = useState<any | null>(null);

  // Custom Dropdown Open States & Refs
  const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isCaborDropdownOpen, setIsCaborDropdownOpen] = useState(false);
  const [caborSearchFilter, setCaborSearchFilter] = useState('');

  const eventDropdownRef = useRef<HTMLDivElement>(null);
  const yearDropdownRef = useRef<HTMLDivElement>(null);
  const caborDropdownRef = useRef<HTMLDivElement>(null);

  // New Event Modal & Deleting Event
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [newEventData, setNewEventData] = useState({ name: '', year: 2026, fullName: '', location: '' });
  const [deletingEvent, setDeletingEvent] = useState<any | null>(null);

  // Click outside to close custom dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (eventDropdownRef.current && !eventDropdownRef.current.contains(event.target as Node)) {
        setIsEventDropdownOpen(false);
      }
      if (yearDropdownRef.current && !yearDropdownRef.current.contains(event.target as Node)) {
        setIsYearDropdownOpen(false);
      }
      if (caborDropdownRef.current && !caborDropdownRef.current.contains(event.target as Node)) {
        setIsCaborDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load all data
  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [hRes, aRes, eRes] = await Promise.all([
        getEventHierarchyData(selectedEventName, selectedYear),
        getAthletes(),
        getAthleteEvents(),
      ]);

      if (hRes.success) {
        setHierarchyData(hRes);
        if (hRes.allCaborList) setAllCaborList(hRes.allCaborList);
      }
      if (aRes.success) {
        setAthletes(aRes.athletes || []);
      }
      if (eRes.success) {
        setEvents(eRes.events || []);
      }
    } catch (err) {
      console.error('Error loading athlete data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [selectedEventName, selectedYear]);

  // Filtered Master Athletes
  const filteredAthletes = athletes.filter((a) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      searchQuery === '' ||
      a.name.toLowerCase().includes(q) ||
      a.nik.includes(q) ||
      (a.schoolName && a.schoolName.toLowerCase().includes(q)) ||
      a.caborName.toLowerCase().includes(q);

    const matchCabor = filterCabor === 'all' || a.caborCode === filterCabor;

    const matchStudent =
      filterStudent === 'all' ||
      (filterStudent === 'student' && a.isStudent) ||
      (filterStudent === 'non-student' && !a.isStudent);

    return matchSearch && matchCabor && matchStudent;
  });

  // Handle Delete Athlete from Master
  const handleConfirmDeleteAthlete = async () => {
    if (!deletingAthlete) return;
    try {
      await deleteAthlete(deletingAthlete.id);
      setDeletingAthlete(null);
      loadAllData();
    } catch (err) {
      console.error('Failed to delete athlete:', err);
    }
  };

  // Handle Remove Athlete from Event
  const handleConfirmRemoveParticipation = async () => {
    if (!removingParticipation) return;
    try {
      await removeAthleteFromEvent(removingParticipation.id);
      setRemovingParticipation(null);
      loadAllData();
    } catch (err) {
      console.error('Failed to remove athlete from event:', err);
    }
  };

  // Handle Delete Event
  const handleConfirmDeleteEvent = async () => {
    if (!deletingEvent) return;
    try {
      await deleteAthleteEvent(deletingEvent.id);
      setDeletingEvent(null);
      loadAllData();
    } catch (err) {
      console.error('Failed to delete event:', err);
    }
  };

  // Handle Create Event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventData.name.trim()) return;
    const res = await createAthleteEvent(newEventData);
    if (res.success) {
      setIsNewEventModalOpen(false);
      setNewEventData({ name: '', year: 2026, fullName: '', location: '' });
      loadAllData();
    } else {
      alert(res.error || 'Gagal membuat event.');
    }
  };

  // Compute unique events and years
  const uniqueEventNames = Array.from(new Set(events.map((ev) => ev.name)));
  if (uniqueEventNames.length === 0) uniqueEventNames.push('Porprov');

  const availableYears = Array.from(
    new Set(
      events
        .filter((ev) => ev.name.toLowerCase() === selectedEventName.toLowerCase())
        .map((ev) => ev.year)
    )
  );
  if (availableYears.length === 0) availableYears.push(2026);

  // Selected cabor group in hierarchy
  const activeCaborGroup = hierarchyData?.caborGroups?.find(
    (g: any) => g.caborCode === selectedCaborCode
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      
      {/* 🧭 MODERN BREADCRUMB & DIRECTORY EXPLORER BAR: Porprov / 2026 / cabor / file */}
      <div className="bg-white dark:bg-gray-900 p-3.5 sm:p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-bold">
          <span className="text-gray-400 flex items-center gap-1.5 px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <FolderCheck size={14} className="text-[#F26522]" />
            <span>Root</span>
          </span>
          <ChevronRight size={14} className="text-gray-300 dark:text-gray-600" />
          
          {/* LEVEL 1: MODERN CUSTOM EVENT DROPDOWN */}
          <div className="relative" ref={eventDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsEventDropdownOpen(!isEventDropdownOpen);
                setIsYearDropdownOpen(false);
                setIsCaborDropdownOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 dark:bg-orange-950/40 text-[#F26522] border border-orange-200 dark:border-orange-800/80 rounded-xl font-black text-xs hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-all shadow-2xs cursor-pointer"
            >
              <Trophy size={13} className="text-[#F26522]" />
              <span>{selectedEventName}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 text-[#F26522] ${
                  isEventDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Event Dropdown Menu */}
            {isEventDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-150 dark:border-gray-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center justify-between">
                  <span>Pilih Folder Event</span>
                  <span className="text-[9px] bg-orange-100 dark:bg-orange-950/60 text-[#F26522] px-1.5 py-0.5 rounded font-bold">
                    {uniqueEventNames.length} Event
                  </span>
                </div>

                <div className="max-h-52 overflow-y-auto space-y-1 py-1">
                  {uniqueEventNames.map((name) => {
                    const isSelected = selectedEventName.toLowerCase() === name.toLowerCase();
                    const count = events.filter((ev) => ev.name.toLowerCase() === name.toLowerCase()).length;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setSelectedEventName(name);
                          setIsEventDropdownOpen(false);
                          setSelectedCaborCode(null);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                          isSelected
                            ? 'bg-orange-50 dark:bg-orange-950/60 text-[#F26522] shadow-2xs'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Folder size={14} className={isSelected ? 'text-[#F26522]' : 'text-gray-400'} />
                          <span>{name}</span>
                        </div>
                        {isSelected && <CheckCircle2 size={13} className="text-[#F26522]" />}
                      </button>
                    );
                  })}
                </div>

                {/* Dropdown Action: Tambah Folder Event Baru */}
                <div className="pt-2 mt-1 border-t border-gray-100 dark:border-gray-800 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEventDropdownOpen(false);
                      setNewEventData({ name: '', year: 2026, fullName: '', location: '' });
                      setIsNewEventModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-extrabold text-[#F26522] bg-orange-50/50 dark:bg-orange-950/30 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors cursor-pointer"
                  >
                    <FolderPlus size={14} />
                    <span>+ Tambah Folder Event Baru</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEventDropdownOpen(false);
                      setActiveTab('events');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    <Settings size={13} />
                    <span>Kelola Semua Event ({events.length})</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <ChevronRight size={14} className="text-gray-300 dark:text-gray-600" />

          {/* LEVEL 2: MODERN CUSTOM YEAR DROPDOWN */}
          <div className="relative" ref={yearDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsYearDropdownOpen(!isYearDropdownOpen);
                setIsEventDropdownOpen(false);
                setIsCaborDropdownOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl font-extrabold text-xs hover:bg-gray-200/70 dark:hover:bg-gray-700 transition-all shadow-2xs cursor-pointer"
            >
              <Calendar size={13} className="text-gray-500" />
              <span>{selectedYear}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 text-gray-400 ${
                  isYearDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Year Dropdown Menu */}
            {isYearDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-150 dark:border-gray-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400">
                  Tahun {selectedEventName}
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1 py-1">
                  {availableYears.map((yr) => {
                    const isSelected = selectedYear === String(yr);
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setSelectedYear(String(yr));
                          setIsYearDropdownOpen(false);
                          setSelectedCaborCode(null);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                          isSelected
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-extrabold'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Calendar size={13} className={isSelected ? 'text-[#F26522]' : 'text-gray-400'} />
                          <span>Tahun {yr}</span>
                        </div>
                        {isSelected && <CheckCircle2 size={13} className="text-[#F26522]" />}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 mt-1 border-t border-gray-100 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsYearDropdownOpen(false);
                      setNewEventData({
                        name: selectedEventName,
                        year: Number(selectedYear) + 1,
                        fullName: `${selectedEventName} Tahun ${Number(selectedYear) + 1}`,
                        location: 'Provinsi Bengkulu',
                      });
                      setIsNewEventModalOpen(true);
                    }}
                    className="w-full flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#F26522] hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors"
                  >
                    <Plus size={13} />
                    <span>+ Tambah Tahun Baru</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <ChevronRight size={14} className="text-gray-300 dark:text-gray-600" />

          {/* LEVEL 3: MODERN CUSTOM CABOR DROPDOWN */}
          <div className="relative" ref={caborDropdownRef}>
            {selectedCaborCode ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl font-black text-xs shadow-2xs">
                <ShieldCheck size={13} />
                <span>{activeCaborGroup?.caborName || selectedCaborCode}</span>
                <button
                  type="button"
                  onClick={() => setSelectedCaborCode(null)}
                  className="ml-1 p-0.5 rounded-full hover:bg-blue-200/60 dark:hover:bg-blue-900/60 text-blue-400 hover:text-blue-700 transition-colors"
                  title="Tampilkan semua cabor"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsCaborDropdownOpen(!isCaborDropdownOpen);
                  setIsEventDropdownOpen(false);
                  setIsYearDropdownOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer"
              >
                <span>Semua Cabang Olahraga</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 text-gray-400 ${
                    isCaborDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            )}

            {/* Cabor Dropdown Menu */}
            {isCaborDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-150 dark:border-gray-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2 pb-2">
                  <input
                    type="text"
                    value={caborSearchFilter}
                    onChange={(e) => setCaborSearchFilter(e.target.value)}
                    placeholder="Cari cabor..."
                    className="w-full px-2.5 py-1.5 bg-gray-50 dark:bg-gray-800 text-xs rounded-lg border border-gray-200 dark:border-gray-700 focus:outline-none"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCaborCode(null);
                      setIsCaborDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold text-left ${
                      selectedCaborCode === null
                        ? 'bg-orange-50 dark:bg-orange-950/60 text-[#F26522]'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span>Semua Cabang Olahraga</span>
                    {selectedCaborCode === null && <CheckCircle2 size={13} className="text-[#F26522]" />}
                  </button>

                  {(allCaborList || [])
                    .filter(
                      (c) =>
                        caborSearchFilter === '' ||
                        c.name.toLowerCase().includes(caborSearchFilter.toLowerCase()) ||
                        c.code.toLowerCase().includes(caborSearchFilter.toLowerCase())
                    )
                    .map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setSelectedCaborCode(c.code);
                          setIsCaborDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                          selectedCaborCode === c.code
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 font-bold'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-[10px] font-mono font-bold text-gray-400">[{c.code}]</span>
                          <span className="truncate">{c.name}</span>
                        </div>
                        {selectedCaborCode === c.code && <CheckCircle2 size={13} className="text-blue-600" />}
                      </button>
                    ))}
                </div>

                <div className="pt-2 mt-1 border-t border-gray-100 dark:border-gray-800">
                  <Link
                    href="/admin/wilayah"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-gray-500 hover:text-[#F26522] transition-colors"
                  >
                    <Settings size={12} />
                    <span>⚙ Kelola Data Cabang Olahraga</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {selectedCaborCode && (
            <>
              <ChevronRight size={14} className="text-gray-300 dark:text-gray-600" />
              <span className="text-gray-500 dark:text-gray-400 font-semibold flex items-center gap-1">
                <FileText size={13} />
                <span>Berkas Atlet ({activeCaborGroup?.athletes?.length || 0} File)</span>
              </span>
            </>
          )}
        </div>

        {/* QUICK ACTION BUTTON: TAMBAH FOLDER EVENT BARU */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNewEventData({ name: '', year: 2026, fullName: '', location: '' });
              setIsNewEventModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F26522] hover:bg-[#d85417] text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
            title="Tambah Folder Event / Kejuaraan Baru"
          >
            <FolderPlus size={14} />
            <span>+ Tambah Folder Event</span>
          </button>
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-100 dark:bg-orange-950/60 text-[#F26522] border border-orange-200 dark:border-orange-800">
              KONI KABUPATEN KEPAHIANG
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-bold text-gray-500">Pemberkasan Resmi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Pemberkasan Digital Atlet ({selectedEventName} {selectedYear})
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">
            Sistem rekam data induk atlet terpadu. 1 atlet memiliki 1 identitas permanen (NIK) yang otomatis dapat digunakan kembali untuk event-event berikutnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setRegisteringAthleteId(undefined);
              setIsRegisterModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <Trophy size={14} />
            <span>Daftarkan ke Event</span>
          </button>

          <button
            onClick={() => {
              setEditingAthlete(null);
              setIsFormModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Tambah Atlet Baru</span>
          </button>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Rekam Atlet</span>
            <Users size={16} className="text-[#F26522]" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">{athletes.length}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Database Induk KONI</div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Kontingen Event Ini</span>
            <Trophy size={16} className="text-purple-500" />
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400">
            {hierarchyData?.event?.participations?.length || 0}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">{selectedEventName} {selectedYear}</div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Cabor Aktif</span>
            <ShieldCheck size={16} className="text-blue-500" />
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {hierarchyData?.caborGroups?.filter((g: any) => g.athletes.length > 0).length || 0} / {allCaborList.length || 0}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">Cabang Olahraga</div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Atlet Pelajar</span>
            <GraduationCap size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {athletes.filter((a) => a.isStudent).length}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">Surat Sekolah & Kartu</div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-px">
        <button
          onClick={() => setActiveTab('hierarchy')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'hierarchy'
              ? 'border-[#F26522] text-[#F26522]'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <FolderCheck size={16} />
          <span>Direktori Berkas ({selectedEventName} {selectedYear})</span>
        </button>

        <button
          onClick={() => setActiveTab('master')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'master'
              ? 'border-[#F26522] text-[#F26522]'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Users size={16} />
          <span>Master Rekam Data Atlet ({athletes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'events'
              ? 'border-[#F26522] text-[#F26522]'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Calendar size={16} />
          <span>Kelola Event / Kejuaraan ({events.length})</span>
        </button>
      </div>

      {/* TAB 1: DIREKTORI BERKAS HIERARKI: Porprov / 2026 / cabor / file */}
      {activeTab === 'hierarchy' && (
        <div className="space-y-6">
          
          {/* If No Cabor is selected: Display Cabor Folder Grid */}
          {!selectedCaborCode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                    <FolderOpen size={18} className="text-[#F26522]" />
                    <span>Daftar Cabang Olahraga ({selectedEventName} {selectedYear})</span>
                  </h3>
                  <p className="text-xs text-gray-500">
                    Pilih folder cabang olahraga untuk melihat daftar file berkas atlet dan nomor perlombaan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {(hierarchyData?.caborGroups || []).map((group: any) => {
                  const hasAthletes = group.athletes.length > 0;
                  return (
                    <div
                      key={group.caborCode}
                      onClick={() => setSelectedCaborCode(group.caborCode)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left group flex flex-col justify-between h-44 ${
                        hasAthletes
                          ? 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-[#F26522] hover:shadow-md'
                          : 'bg-gray-50/60 dark:bg-gray-850/40 border-dashed border-gray-200 dark:border-gray-800 hover:border-gray-300 opacity-80'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900 flex items-center justify-center text-[#F26522] font-black shrink-0 overflow-hidden">
                          {group.logoUrl ? (
                            <img src={group.logoUrl} alt={group.caborName} className="w-full h-full object-contain p-1.5" />
                          ) : (
                            <Folder size={22} />
                          )}
                        </div>

                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          hasAthletes
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                        }`}>
                          {group.athletes.length} Berkas Atlet
                        </span>
                      </div>

                      <div className="space-y-1 mt-2">
                        <div className="text-xs font-black text-gray-900 dark:text-white group-hover:text-[#F26522] transition-colors line-clamp-1">
                          {group.caborName}
                        </div>
                        <div className="text-[11px] font-mono text-gray-400">
                          Kode: {group.caborCode} • {group.totalCategories} Nomor Tanding
                        </div>
                      </div>

                      <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-[#F26522]">
                        <span>Buka Berkas Cabor</span>
                        <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* If a Cabor IS Selected: Display Athlete Files in that Cabor */
            <div className="space-y-4">
              <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <button
                    onClick={() => setSelectedCaborCode(null)}
                    className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-600 dark:text-gray-300 transition-colors"
                    title="Kembali ke daftar Cabor"
                  >
                    <ArrowRight size={16} className="rotate-180" />
                  </button>
                  <div>
                    <div className="text-xs font-bold text-[#F26522]">
                      Direktori Cabor: {activeCaborGroup?.caborCode}
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white">
                      {activeCaborGroup?.caborName} ({activeCaborGroup?.athletes?.length || 0} Atlet Terdaftar)
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setRegisteringAthleteId(undefined);
                      setIsRegisterModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Daftarkan Atlet ke Cabor Ini</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingAthlete(null);
                      setIsFormModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Tambah Atlet Baru</span>
                  </button>
                </div>
              </div>

              {/* Athletes in Cabor List */}
              {activeCaborGroup?.athletes?.length === 0 ? (
                <div className="p-12 text-center bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                  <FolderCheck size={40} className="mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                  <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                    Belum ada berkas atlet untuk {activeCaborGroup?.caborName}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                    Daftarkan atlet dari rekam master yang sudah ada atau buat rekam data atlet baru.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button
                      onClick={() => setIsRegisterModalOpen(true)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl"
                    >
                      Pilih Atlet Terdaftar
                    </button>
                    <button
                      onClick={() => setIsFormModalOpen(true)}
                      className="px-4 py-2 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-bold rounded-xl"
                    >
                      Tambah Atlet Baru
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCaborGroup?.athletes?.map((entry: any) => {
                    const at = entry.athlete;
                    return (
                      <div
                        key={entry.participationId}
                        className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xs hover:border-[#F26522] transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-start gap-4">
                          {/* Pasfoto 2:3 */}
                          <div className="w-16 h-22 rounded-xl overflow-hidden bg-slate-100 border border-orange-500/30 shrink-0 shadow-xs">
                            {at.photo ? (
                              <img src={at.photo} alt={at.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <User size={24} />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 space-y-1.5 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold truncate">
                                {at.nik ? `NIK: ${at.nik}` : 'NIK: -'}
                              </span>
                              <AthleteCompletenessBadge athlete={at} size="sm" align="right" />
                            </div>

                            <div className="text-sm font-extrabold text-gray-900 dark:text-white truncate">
                              {at.name}
                            </div>

                            <div className="text-[11px] text-gray-500">
                              {at.gender} • {at.birthPlace},{' '}
                              {at.birthDate ? new Date(at.birthDate).toLocaleDateString('id-ID') : '-'}
                            </div>

                            {at.isStudent && (
                              <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                <GraduationCap size={12} />
                                <span>{at.schoolName}</span>
                              </div>
                            )}

                            {/* Nomor Perlombaan */}
                            <div className="pt-1 flex flex-wrap gap-1">
                              {entry.categories?.map((cat: string, idx: number) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Document Badges & Action Buttons */}
                        <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                            <span className={`px-1.5 py-0.5 rounded ${at.ktpDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                              KTP
                            </span>
                            <span className={`px-1.5 py-0.5 rounded ${at.kkDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                              KK
                            </span>
                            {at.isStudent && (
                              <>
                                <span className={`px-1.5 py-0.5 rounded ${at.studentCardDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                                  Kartu Pelajar
                                </span>
                                <span className={`px-1.5 py-0.5 rounded ${at.schoolLetterDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                                  Surat Sekolah
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setViewingAthlete(at);
                                setViewingParticipation(entry);
                                setIsDossierModalOpen(true);
                              }}
                              className="px-3 py-1.5 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-bold rounded-lg shadow-xs transition-all inline-flex items-center gap-1"
                            >
                              <FileText size={12} />
                              <span>Buka File</span>
                            </button>

                            <button
                              onClick={() => {
                                setEditingAthlete(at);
                                setIsFormModalOpen(true);
                              }}
                              className="p-1.5 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                              title="Edit Data Atlet"
                            >
                              <Edit size={14} />
                            </button>

                            <button
                              onClick={() => setRemovingParticipation({ id: entry.participationId, name: at.name })}
                              className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              title="Keluarkan dari Kontingen Event Ini"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MASTER REKAM DATA ATLET (1 ATLET = 1 REKAM DATA) */}
      {activeTab === 'master' && (
        <div className="space-y-4">
          
          {/* SEARCH & FILTER BAR */}
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full sm:w-auto">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan nama atlet, 16 digit NIK, asal sekolah..."
                className="w-full pl-9 pr-3.5 py-2 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Filter Cabor */}
              <select
                value={filterCabor}
                onChange={(e) => setFilterCabor(e.target.value)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 text-xs font-semibold text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none"
              >
                <option value="all">Semua Cabor</option>
                {allCaborList.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Filter Pelajar */}
              <select
                value={filterStudent}
                onChange={(e) => setFilterStudent(e.target.value as any)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 text-xs font-semibold text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none"
              >
                <option value="all">Semua Kategori</option>
                <option value="student">Pelajar Saja</option>
                <option value="non-student">Umum Saja</option>
              </select>
            </div>
          </div>

          {/* TABLE OF MASTER ATHLETES */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 uppercase tracking-wider font-extrabold border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="py-3 px-4">Atlet & Foto 2:3</th>
                    <th className="py-3 px-4">NIK & TTL</th>
                    <th className="py-3 px-4">Cabor Pokok</th>
                    <th className="py-3 px-4">Status Sekolah</th>
                    <th className="py-3 px-4">Kelengkapan Berkas</th>
                    <th className="py-3 px-4">Event Terdaftar</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredAthletes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400">
                        <Users size={36} className="mx-auto mb-2 opacity-40" />
                        <p className="font-bold text-xs">Belum ada data atlet yang sesuai</p>
                      </td>
                    </tr>
                  ) : (
                    filteredAthletes.map((a) => (
                      <tr key={a.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
                        {/* Foto & Nama */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-14 rounded-lg overflow-hidden bg-slate-100 border border-gray-200 dark:border-gray-700 shrink-0">
                              {a.photo ? (
                                <img src={a.photo} alt={a.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                  <User size={16} />
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-extrabold text-gray-900 dark:text-white">{a.name}</div>
                              <div className="text-[11px] text-gray-400">{a.gender || '-'}</div>
                            </div>
                          </div>
                        </td>

                        {/* NIK & TTL */}
                        <td className="py-3 px-4">
                          {a.nik ? (
                            <div className="font-mono font-bold text-gray-800 dark:text-gray-200">{a.nik}</div>
                          ) : (
                            <div className="text-[11px] text-gray-400 italic">NIK belum diisi</div>
                          )}
                          <div className="text-[11px] text-gray-500">
                            {a.birthPlace || a.birthDate
                              ? `${a.birthPlace || '-'}, ${a.birthDate ? new Date(a.birthDate).toLocaleDateString('id-ID') : '-'}`
                              : 'TTL belum diisi'}
                          </div>
                        </td>

                        {/* Cabor */}
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#F26522]">{a.caborName || '-'}</span>
                          {a.caborCode && (
                            <div className="text-[10px] text-gray-400 font-mono">({a.caborCode})</div>
                          )}
                        </td>

                        {/* Status Sekolah */}
                        <td className="py-3 px-4">
                          {a.isStudent ? (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                                <GraduationCap size={11} /> Pelajar
                              </span>
                              <div className="text-[11px] text-gray-500 font-medium mt-0.5 truncate max-w-[150px]">
                                {a.schoolName || '-'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-[11px]">Umum</span>
                          )}
                        </td>

                        {/* Kelengkapan Berkas (10/10) */}
                        <td className="py-3 px-4">
                          <div className="flex flex-col gap-1.5 items-start">
                            <AthleteCompletenessBadge athlete={a} size="xs" align="left" />
                            <div className="flex items-center gap-1">
                              <span
                                title={a.ktpDoc ? 'Dokumen KTP Terunggah' : 'KTP Belum Diunggah'}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold ${
                                  a.ktpDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                                }`}
                              >
                                KTP
                              </span>
                              <span
                                title={a.kkDoc ? 'Dokumen KK Terunggah' : 'KK Belum Diunggah'}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold ${
                                  a.kkDoc ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                                }`}
                              >
                                KK
                              </span>
                              <span
                                title={a.photo ? 'Foto 2:3 Terunggah' : 'Foto 2:3 Belum Diunggah'}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold ${
                                  a.photo ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                                }`}
                              >
                                2:3
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Event Terdaftar */}
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {a.participations?.map((p: any) => (
                              <span
                                key={p.id}
                                className="px-2 py-0.5 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[10px] font-bold rounded-md"
                              >
                                {p.event?.name} {p.event?.year}
                              </span>
                            ))}
                            {(!a.participations || a.participations.length === 0) && (
                              <span className="text-gray-400 text-[11px] italic">Belum ada</span>
                            )}
                          </div>
                        </td>

                        {/* Aksi */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setViewingAthlete(a);
                                setViewingParticipation(a.participations?.[0] || null);
                                setIsDossierModalOpen(true);
                              }}
                              className="p-1.5 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                              title="Buka Berkas Digital"
                            >
                              <FileText size={15} />
                            </button>

                            <button
                              onClick={() => {
                                setRegisteringAthleteId(a.id);
                                setIsRegisterModalOpen(true);
                              }}
                              className="p-1.5 text-purple-600 hover:text-purple-700 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/30"
                              title="Daftarkan ke Event Baru"
                            >
                              <Trophy size={15} />
                            </button>

                            <button
                              onClick={() => {
                                setEditingAthlete(a);
                                setIsFormModalOpen(true);
                              }}
                              className="p-1.5 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                              title="Edit Rekam Data"
                            >
                              <Edit size={15} />
                            </button>

                            <button
                              onClick={() => setDeletingAthlete(a)}
                              className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                              title="Hapus Atlet"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KELOLA EVENT / PERLOMBAAN */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                Daftar Agenda Kejuaraan & Pekan Olahraga
              </h3>
              <p className="text-xs text-gray-500">
                Data induk perlombaan. Setiap event memiliki folder berkas cabor dan atlet masing-masing.
              </p>
            </div>
            <button
              onClick={() => setIsNewEventModalOpen(true)}
              className="px-4 py-2 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>Tambah Event Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-orange-100 dark:bg-orange-950/60 text-[#F26522] font-black text-xs rounded-md">
                    {ev.year}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                    {ev.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-gray-900 dark:text-white">{ev.name}</h4>
                  <p className="text-xs text-gray-500">{ev.fullName || `${ev.name} Tahun ${ev.year}`}</p>
                </div>

                <div className="text-xs font-semibold text-gray-600 dark:text-gray-300 flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                  <span>Lokasi: {ev.location || 'Bengkulu'}</span>
                  <span className="font-extrabold text-purple-600">{ev._count?.participations || 0} Atlet</span>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-gray-100 dark:border-gray-800">
                  <button
                    onClick={() => {
                      setSelectedEventName(ev.name);
                      setSelectedYear(String(ev.year));
                      setSelectedCaborCode(null);
                      setActiveTab('hierarchy');
                    }}
                    className="text-xs font-bold text-[#F26522] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Buka Direktori Berkas</span>
                    <ArrowRight size={12} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingEvent(ev)}
                    className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                    title={`Hapus event ${ev.name} ${ev.year}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: FORM ATLET (TAMBAH / EDIT) */}
      <AthleteFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={() => {
          loadAllData();
        }}
        athlete={editingAthlete}
        caborList={allCaborList}
        defaultEventId={hierarchyData?.event?.id}
        defaultCaborCode={selectedCaborCode || undefined}
        defaultCaborName={activeCaborGroup?.caborName || undefined}
      />

      {/* MODAL: DIGITAL DOSSIER VIEWER & PRINT */}
      <AthleteDossierModal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        athlete={viewingAthlete}
        participation={viewingParticipation}
        eventName={selectedEventName}
        year={selectedYear}
      />

      {/* MODAL: DAFTARKAN ATLET KE EVENT BARU (REUSE FILE) */}
      <RegisterToEventModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccess={() => {
          loadAllData();
        }}
        athletes={athletes}
        events={events}
        defaultAthleteId={registeringAthleteId}
        defaultEventId={hierarchyData?.event?.id}
      />

      {/* MODAL: HAPUS ATLET DARI MASTER DATA */}
      {deletingAthlete && (
        <ConfirmModal
          isOpen={Boolean(deletingAthlete)}
          title="Hapus Rekam Data Atlet"
          message={`Apakah Anda yakin ingin menghapus atlet "${deletingAthlete.name}" (NIK: ${deletingAthlete.nik})? Rekam data dan semua berkas partisipasinya akan dihapus permanen.`}
          onConfirm={handleConfirmDeleteAthlete}
          onCancel={() => setDeletingAthlete(null)}
          confirmLabel="Ya, Hapus Atlet"
          cancelLabel="Batal"
          variant="danger"
        />
      )}

      {/* MODAL: KELUARKAN ATLET DARI EVENT */}
      {removingParticipation && (
        <ConfirmModal
          isOpen={Boolean(removingParticipation)}
          title="Keluarkan dari Kontingen Event"
          message={`Keluarkan "${removingParticipation.name}" dari kontingen ${selectedEventName} ${selectedYear}? Rekam data induk atlet tetap aman dan dapat didaftarkan kembali nanti.`}
          onConfirm={handleConfirmRemoveParticipation}
          onCancel={() => setRemovingParticipation(null)}
          confirmLabel="Ya, Keluarkan"
          cancelLabel="Batal"
          variant="danger"
        />
      )}

      {/* MODAL: HAPUS EVENT / FOLDER */}
      {deletingEvent && (
        <ConfirmModal
          isOpen={Boolean(deletingEvent)}
          title="Hapus Event / Folder Perlombaan"
          message={`Apakah Anda yakin ingin menghapus event "${deletingEvent.name} ${deletingEvent.year}"? Rekam data induk atlet tidak akan terhapus, namun catatan partisipasi pada event ini akan ditiadakan.`}
          onConfirm={handleConfirmDeleteEvent}
          onCancel={() => setDeletingEvent(null)}
          confirmLabel="Ya, Hapus Event"
          cancelLabel="Batal"
          variant="danger"
        />
      )}

      {/* MODAL: BUAT EVENT BARU */}
      {isNewEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-800 space-y-4">
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Trophy size={18} className="text-[#F26522]" />
              <span>Tambah Event / Kejuaraan Baru</span>
            </h3>

            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Nama Singkat Event (e.g. Porprov, Popda, Kejurda) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newEventData.name}
                  onChange={(e) => setNewEventData({ ...newEventData, name: e.target.value })}
                  placeholder="Porprov"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Tahun Pelaksanaan <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  value={newEventData.year}
                  onChange={(e) => setNewEventData({ ...newEventData, year: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Nama Lengkap Resmi
                </label>
                <input
                  type="text"
                  value={newEventData.fullName}
                  onChange={(e) => setNewEventData({ ...newEventData, fullName: e.target.value })}
                  placeholder="Pekan Olahraga Provinsi Bengkulu X Tahun 2026"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Lokasi Tuan Rumah
                </label>
                <input
                  type="text"
                  value={newEventData.location}
                  onChange={(e) => setNewEventData({ ...newEventData, location: e.target.value })}
                  placeholder="Provinsi Bengkulu"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F26522]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewEventModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 rounded-xl hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#F26522] hover:bg-[#d85417] text-white text-xs font-extrabold rounded-xl shadow-xs"
                >
                  Simpan Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
