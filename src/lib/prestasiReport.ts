import type { PrestasiRecord, TournamentEvent } from './prestasiData';

export type MedalType = 'Emas' | 'Perak' | 'Perunggu' | 'Partisipasi';

export interface PrestasiAthleteEntryJson {
  matchClass: string;
  medal: MedalType;
  participantType?: 'Perseorangan' | 'Tim';
  teamMembers?: string[];
  notes?: string;
  date?: string;
  location?: string;
}

export interface PrestasiAthleteJson {
  name: string;
  participantType?: 'Perseorangan' | 'Tim';
  coach?: string;
  teamMembers?: string[];
  notes?: string;
  entries: PrestasiAthleteEntryJson[];
}

export interface PrestasiSummaryRowJson {
  matchClass: string;
  emas: number;
  perak: number;
  perunggu: number;
}

export interface PrestasiCaborJson {
  cabor: string;
  caborCode?: string;
  athletes?: PrestasiAthleteJson[];
  summaryRows?: PrestasiSummaryRowJson[];
}

export interface PrestasiEventMetaJson {
  slug: string;
  name: string;
  shortName: string;
  edition?: string;
  year: number;
  period: string;
  location: string;
  level?: 'Daerah' | 'Provinsi' | 'Regional' | 'Nasional' | 'Internasional';
  status?: 'Selesai' | 'Berlangsung' | 'Akan Datang';
  contingentRank?: number;
  totalContingents?: number;
  description?: string;
}

export interface PrestasiDocumentMetaJson {
  rekapTitle?: string;
  laporanTitle?: string;
  subtitle?: string;
  place?: string;
  dateText?: string;
  rekapFootnote?: string;
  laporanFootnote?: string;
  watermarkFooter?: string;
}

export interface PrestasiReportJson {
  event: PrestasiEventMetaJson;
  document?: PrestasiDocumentMetaJson;
  cabors: PrestasiCaborJson[];
}

export interface RekapMatchRow {
  matchClass: string;
  emas: number;
  perak: number;
  perunggu: number;
  total: number;
}

export interface RekapCaborGroup {
  cabor: string;
  caborCode: string;
  rows: RekapMatchRow[];
  emas: number;
  perak: number;
  perunggu: number;
  total: number;
}

export interface CaborDetailComputed {
  cabor: string;
  caborCode: string;
  athleteCount: number;
  entryCount: number;
  emas: number;
  perak: number;
  perunggu: number;
  totalMedals: number;
  athletes: {
    no: number;
    name: string;
    entries: {
      matchClass: string;
      medal: MedalType;
    }[];
  }[];
}

export function normalizeMedal(val: unknown): MedalType {
  const s = String(val || '').trim().toLowerCase();
  if (s === 'emas' || s === 'gold') return 'Emas';
  if (s === 'perak' || s === 'silver') return 'Perak';
  if (s === 'perunggu' || s === 'bronze') return 'Perunggu';
  return 'Partisipasi';
}

export function slugifyEvent(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `event-${Date.now()}`;
}

export function validateAndNormalizePrestasiJson(raw: unknown): PrestasiReportJson {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Format JSON harus berupa objek utama { "event": ..., "cabors": [...] }.');
  }

  const obj = raw as Record<string, any>;
  if (!obj.event || typeof obj.event !== 'object') {
    throw new Error('Properti "event" wajib ada di dalam JSON.');
  }
  if (!Array.isArray(obj.cabors) || obj.cabors.length === 0) {
    throw new Error('Properti "cabors" harus berupa array minimal 1 cabang olahraga.');
  }

  const eventName = String(obj.event.name || obj.event.shortName || '').trim();
  if (!eventName) {
    throw new Error('Properti "event.name" wajib diisi.');
  }

  const shortName = String(obj.event.shortName || eventName).trim();
  const year = Number(obj.event.year) || new Date().getFullYear();
  const slug = String(obj.event.slug || slugifyEvent(shortName)).trim();

  const normalizedCabors: PrestasiCaborJson[] = obj.cabors.map((c: any, idx: number) => {
    if (!c || typeof c !== 'object' || !String(c.cabor || '').trim()) {
      throw new Error(`Item cabor pada indeks ke-${idx} wajib memiliki nama "cabor".`);
    }

    const athletes: PrestasiAthleteJson[] = Array.isArray(c.athletes)
      ? c.athletes.map((a: any, aIdx: number) => {
          if (!a || !String(a.name || '').trim()) {
            throw new Error(`Atlet pada cabor "${c.cabor}" indeks ke-${aIdx} wajib memiliki "name".`);
          }
          const entries: PrestasiAthleteEntryJson[] = Array.isArray(a.entries)
            ? a.entries
                .filter((e: any) => e && String(e.matchClass || '').trim())
                .map((e: any) => ({
                  matchClass: String(e.matchClass).trim(),
                  medal: normalizeMedal(e.medal),
                  participantType: e.participantType === 'Tim' ? 'Tim' : a.participantType === 'Tim' ? 'Tim' : 'Perseorangan',
                  teamMembers: Array.isArray(e.teamMembers) ? e.teamMembers.map(String) : undefined,
                  notes: e.notes ? String(e.notes) : undefined,
                  date: e.date ? String(e.date) : undefined,
                  location: e.location ? String(e.location) : undefined,
                }))
            : [];

          return {
            name: String(a.name).trim(),
            participantType: a.participantType === 'Tim' ? 'Tim' : 'Perseorangan',
            coach: a.coach ? String(a.coach) : undefined,
            teamMembers: Array.isArray(a.teamMembers) ? a.teamMembers.map(String) : undefined,
            notes: a.notes ? String(a.notes) : undefined,
            entries,
          };
        })
      : [];

    const summaryRows: PrestasiSummaryRowJson[] | undefined = Array.isArray(c.summaryRows)
      ? c.summaryRows
          .filter((r: any) => r && String(r.matchClass || '').trim())
          .map((r: any) => ({
            matchClass: String(r.matchClass).trim(),
            emas: Math.max(0, Number(r.emas) || 0),
            perak: Math.max(0, Number(r.perak) || 0),
            perunggu: Math.max(0, Number(r.perunggu) || 0),
          }))
      : undefined;

    if (athletes.length === 0 && (!summaryRows || summaryRows.length === 0)) {
      throw new Error(`Cabor "${c.cabor}" wajib memiliki minimal "athletes" atau "summaryRows".`);
    }

    return {
      cabor: String(c.cabor).trim(),
      caborCode: String(c.caborCode || c.cabor).trim().toUpperCase(),
      athletes,
      summaryRows,
    };
  });

  const doc = obj.document && typeof obj.document === 'object' ? obj.document : {};

  return {
    event: {
      slug,
      name: eventName,
      shortName,
      edition: obj.event.edition ? String(obj.event.edition) : '',
      year,
      period: String(obj.event.period || `${year}`),
      location: String(obj.event.location || 'Kabupaten Kepahiang'),
      level: obj.event.level || 'Provinsi',
      status: obj.event.status || 'Selesai',
      contingentRank: Number(obj.event.contingentRank) || 0,
      totalContingents: Number(obj.event.totalContingents) || 0,
      description: obj.event.description ? String(obj.event.description) : '',
    },
    document: {
      rekapTitle: doc.rekapTitle ? String(doc.rekapTitle) : 'REKAP PENCAPAIAN CABANG OLAHRAGA',
      laporanTitle: doc.laporanTitle ? String(doc.laporanTitle) : 'LAPORAN PENCAPAIAN CABANG OLAHRAGA',
      subtitle: doc.subtitle !== undefined ? String(doc.subtitle) : '',
      place: doc.place ? String(doc.place) : 'Kepahiang',
      dateText: doc.dateText ? String(doc.dateText) : `Kepahiang, ............. ${year}`,
      rekapFootnote: doc.rekapFootnote
        ? String(doc.rekapFootnote)
        : 'Medali beregu dihitung satu kali per tim/nomor pertandingan.',
      laporanFootnote: doc.laporanFootnote
        ? String(doc.laporanFootnote)
        : 'Medali beregu dihitung satu kali per nomor pertandingan, bukan per anggota tim.',
      watermarkFooter: doc.watermarkFooter ? String(doc.watermarkFooter) : '',
    },
    cabors: normalizedCabors,
  };
}

/**
 * Hitung data Dokumen 1: REKAP PENCAPAIAN CABANG OLAHRAGA
 */
export function computeRekapData(payload: PrestasiReportJson): {
  groups: RekapCaborGroup[];
  totals: {
    totalCabors: number;
    emas: number;
    perak: number;
    perunggu: number;
    total: number;
  };
} {
  const groups: RekapCaborGroup[] = [];
  let grandEmas = 0;
  let grandPerak = 0;
  let grandPerunggu = 0;

  for (const cabor of payload.cabors) {
    let rows: RekapMatchRow[] = [];

    if (cabor.summaryRows && cabor.summaryRows.length > 0) {
      rows = cabor.summaryRows.map((r) => ({
        matchClass: r.matchClass,
        emas: r.emas,
        perak: r.perak,
        perunggu: r.perunggu,
        total: r.emas + r.perak + r.perunggu,
      }));
    } else if (cabor.athletes && cabor.athletes.length > 0) {
      const map = new Map<string, RekapMatchRow>();
      for (const athlete of cabor.athletes) {
        for (const entry of athlete.entries) {
          if (!map.has(entry.matchClass)) {
            map.set(entry.matchClass, {
              matchClass: entry.matchClass,
              emas: 0,
              perak: 0,
              perunggu: 0,
              total: 0,
            });
          }
          const target = map.get(entry.matchClass)!;
          if (entry.medal === 'Emas') target.emas += 1;
          else if (entry.medal === 'Perak') target.perak += 1;
          else if (entry.medal === 'Perunggu') target.perunggu += 1;
          target.total = target.emas + target.perak + target.perunggu;
        }
      }
      rows = Array.from(map.values());
    }

    const caborEmas = rows.reduce((s, r) => s + r.emas, 0);
    const caborPerak = rows.reduce((s, r) => s + r.perak, 0);
    const caborPerunggu = rows.reduce((s, r) => s + r.perunggu, 0);
    const caborTotal = caborEmas + caborPerak + caborPerunggu;

    grandEmas += caborEmas;
    grandPerak += caborPerak;
    grandPerunggu += caborPerunggu;

    groups.push({
      cabor: cabor.cabor,
      caborCode: cabor.caborCode || cabor.cabor.toUpperCase(),
      rows,
      emas: caborEmas,
      perak: caborPerak,
      perunggu: caborPerunggu,
      total: caborTotal,
    });
  }

  return {
    groups,
    totals: {
      totalCabors: groups.length,
      emas: grandEmas,
      perak: grandPerak,
      perunggu: grandPerunggu,
      total: grandEmas + grandPerak + grandPerunggu,
    },
  };
}

/**
 * Hitung data Dokumen 2: LAPORAN PENCAPAIAN PER CABOR (Detail Atlet)
 */
export function computeCaborDetail(caborItem: PrestasiCaborJson): CaborDetailComputed {
  const athletes = (caborItem.athletes || []).map((a, index) => ({
    no: index + 1,
    name: a.name,
    entries: a.entries.map((e) => ({
      matchClass: e.matchClass,
      medal: e.medal,
    })),
  }));

  let emas = 0;
  let perak = 0;
  let perunggu = 0;
  let entryCount = 0;

  for (const a of athletes) {
    for (const e of a.entries) {
      entryCount += 1;
      if (e.medal === 'Emas') emas += 1;
      else if (e.medal === 'Perak') perak += 1;
      else if (e.medal === 'Perunggu') perunggu += 1;
    }
  }

  // Fallback if only summaryRows exist
  if (athletes.length === 0 && caborItem.summaryRows && caborItem.summaryRows.length > 0) {
    for (const r of caborItem.summaryRows) {
      emas += r.emas;
      perak += r.perak;
      perunggu += r.perunggu;
      entryCount += r.emas + r.perak + r.perunggu;
    }
  }

  return {
    cabor: caborItem.cabor,
    caborCode: caborItem.caborCode || caborItem.cabor.toUpperCase(),
    athleteCount: athletes.length,
    entryCount,
    emas,
    perak,
    perunggu,
    totalMedals: emas + perak + perunggu,
    athletes,
  };
}

/**
 * Konversi payload JSON ke format halaman publik /prestasi & /prestasi/[slug]
 */
export function convertReportToPublicData(payload: PrestasiReportJson): {
  event: TournamentEvent;
  records: PrestasiRecord[];
} {
  const rekap = computeRekapData(payload);

  const standingsByCabor = rekap.groups
    .map((g) => ({
      cabor: g.caborCode && g.caborCode !== g.cabor.toUpperCase() ? `${g.caborCode} (${g.cabor})` : g.cabor,
      gold: g.emas,
      silver: g.perak,
      bronze: g.perunggu,
      total: g.total,
    }))
    .sort((a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || b.total - a.total);

  const event: TournamentEvent = {
    slug: payload.event.slug,
    name: payload.event.name,
    shortName: payload.event.shortName,
    edition: payload.event.edition || `${payload.event.year}`,
    year: payload.event.year,
    period: payload.event.period,
    location: payload.event.location,
    status: payload.event.status || 'Selesai',
    description:
      payload.event.description ||
      `Rekapitulasi dan laporan pencapaian kontingen KONI Kabupaten Kepahiang pada ${payload.event.name}.`,
    contingentRank: payload.event.contingentRank || 0,
    totalContingents: payload.event.totalContingents || 0,
    medals: {
      gold: rekap.totals.emas,
      silver: rekap.totals.perak,
      bronze: rekap.totals.perunggu,
      total: rekap.totals.total,
    },
    standingsByCabor,
  };

  const records: PrestasiRecord[] = [];
  let recCounter = 1;

  for (const cabor of payload.cabors) {
    const caborDisplay =
      cabor.caborCode && cabor.caborCode !== cabor.cabor.toUpperCase()
        ? `${cabor.caborCode} (${cabor.cabor})`
        : cabor.cabor;

    if (cabor.athletes && cabor.athletes.length > 0) {
      for (const athlete of cabor.athletes) {
        for (const entry of athlete.entries) {
          if (entry.medal === 'Partisipasi') continue;
          records.push({
            id: `${payload.event.slug}-rec-${recCounter++}`,
            name: athlete.name,
            participantType: entry.participantType || athlete.participantType || 'Perseorangan',
            cabor: caborDisplay,
            caborCode: cabor.caborCode || cabor.cabor.toUpperCase(),
            event: payload.event.shortName,
            eventSlug: payload.event.slug,
            year: payload.event.year,
            medal: entry.medal,
            matchClass: entry.matchClass,
            level: payload.event.level || 'Provinsi',
            teamMembers: entry.teamMembers || athlete.teamMembers,
            coach: athlete.coach,
            notes: entry.notes || athlete.notes,
            date: entry.date || payload.event.period,
            location: entry.location || payload.event.location,
          });
        }
      }
    } else if (cabor.summaryRows && cabor.summaryRows.length > 0) {
      for (const row of cabor.summaryRows) {
        const pushMedal = (medal: 'Emas' | 'Perak' | 'Perunggu', count: number) => {
          for (let i = 0; i < count; i++) {
            records.push({
              id: `${payload.event.slug}-rec-${recCounter++}`,
              name: `Kontingen ${cabor.cabor}`,
              participantType: 'Tim',
              cabor: caborDisplay,
              caborCode: cabor.caborCode || cabor.cabor.toUpperCase(),
              event: payload.event.shortName,
              eventSlug: payload.event.slug,
              year: payload.event.year,
              medal,
              matchClass: row.matchClass,
              level: payload.event.level || 'Provinsi',
              date: payload.event.period,
              location: payload.event.location,
            });
          }
        };
        pushMedal('Emas', row.emas);
        pushMedal('Perak', row.perak);
        pushMedal('Perunggu', row.perunggu);
      }
    }
  }

  return { event, records };
}

/**
 * Template JSON Siap Pakai (mencakup contoh Rekap & Laporan Atletik sesuai dokumen resmi)
 */
export const PRESTASI_JSON_TEMPLATE: PrestasiReportJson = {
  event: {
    slug: 'porprov-x-bengkulu-2026',
    name: 'Pekan Olahraga Provinsi (PORPROV) X Bengkulu 2026',
    shortName: 'PORPROV X BENGKULU 2026',
    edition: 'Edisi Ke-X',
    year: 2026,
    period: '1 - 5 Desember 2026',
    location: 'Kota Bengkulu, Prov. Bengkulu',
    level: 'Provinsi',
    status: 'Selesai',
    contingentRank: 3,
    totalContingents: 10,
    description:
      'Rekapitulasi dan laporan pencapaian Kontingen KONI Kabupaten Kepahiang pada ajang PORPROV X Bengkulu Tahun 2026.',
  },
  document: {
    rekapTitle: 'REKAP PENCAPAIAN CABANG OLAHRAGA',
    laporanTitle: 'LAPORAN PENCAPAIAN CABANG OLAHRAGA',
    subtitle: '',
    place: 'Kepahiang',
    dateText: 'Kepahiang, ............. 2026',
    rekapFootnote: 'Medali beregu dihitung satu kali per tim/nomor pertandingan.',
    laporanFootnote: 'Medali beregu dihitung satu kali per nomor pertandingan, bukan per anggota tim.',
    watermarkFooter: '',
  },
  cabors: [
    {
      cabor: 'Atletik',
      caborCode: 'PASI',
      athletes: [
        {
          name: 'Rizki Maulana',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: '100 m Putra', medal: 'Emas' },
            { matchClass: '200 m Putra', medal: 'Perak' },
            { matchClass: '4 x 100 m Putra', medal: 'Perunggu', participantType: 'Tim' },
          ],
        },
        {
          name: 'Siti Rahmawati',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: '100 m Putri', medal: 'Emas' },
            { matchClass: '400 m Putri', medal: 'Perak' },
          ],
        },
        {
          name: 'Doni Pratama',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: 'Lompat Jauh Putra', medal: 'Emas' },
            { matchClass: 'Lompat Tinggi Putra', medal: 'Perunggu' },
            { matchClass: 'Tolak Peluru Putra', medal: 'Perunggu' },
          ],
        },
        {
          name: 'Nurul Aisyah',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: '800 m Putri', medal: 'Perak' },
            { matchClass: '1.500 m Putri', medal: 'Perunggu' },
          ],
        },
        {
          name: 'Andika Saputra',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: '400 m Putra', medal: 'Emas' },
            { matchClass: '4 x 400 m Putra', medal: 'Perak', participantType: 'Tim' },
          ],
        },
        {
          name: 'Dinda Lestari',
          participantType: 'Perseorangan',
          entries: [
            { matchClass: 'Lempar Cakram Putri', medal: 'Perunggu' },
            { matchClass: 'Lempar Lembing Putri', medal: 'Perunggu' },
          ],
        },
      ],
    },
    {
      cabor: 'Renang',
      caborCode: 'PRSI',
      athletes: [
        {
          name: 'Fajar Pratama',
          participantType: 'Perseorangan',
          entries: [{ matchClass: '50 m Gaya Bebas Putra', medal: 'Emas' }],
        },
        {
          name: 'Nadia Putri',
          participantType: 'Perseorangan',
          entries: [{ matchClass: '100 m Gaya Bebas Putri', medal: 'Perak' }],
        },
      ],
    },
    {
      cabor: 'Karate',
      caborCode: 'FORKI',
      athletes: [
        {
          name: 'Aulia Azzahra',
          participantType: 'Perseorangan',
          entries: [{ matchClass: 'Kata Perorangan Putri', medal: 'Emas' }],
        },
        {
          name: 'Rian Hidayat',
          participantType: 'Perseorangan',
          entries: [{ matchClass: 'Kumite Putra', medal: 'Perunggu' }],
        },
      ],
    },
  ],
};
