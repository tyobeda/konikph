'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface AthleteInput {
  nik?: string;
  name: string;
  gender?: string;
  birthPlace?: string;
  birthDate?: string | Date;
  address?: string;
  phone?: string;
  caborCode?: string;
  caborName?: string;
  photo?: string;
  ktpDoc?: string;
  kkDoc?: string;
  isStudent?: boolean;
  schoolName?: string;
  studentCardDoc?: string;
  schoolLetterDoc?: string;
  bloodType?: string;
  height?: number;
  weight?: number;
  status?: string;
  // Optional initial event registration
  eventId?: string;
  categories?: string[];
  notes?: string;
}

// ── 1. ENSURE DEFAULT PORPROV 2026 EVENT ──────────────────────────────────────
export async function ensureDefaultPorprovEvent() {
  try {
    const existing = await prisma.athleteEvent.findFirst({
      where: {
        OR: [
          { slug: 'porprov-2026' },
          { name: { equals: 'Porprov', mode: 'insensitive' }, year: 2026 },
        ],
      },
    });

    if (existing) {
      return { success: true, event: existing };
    }

    const created = await prisma.athleteEvent.create({
      data: {
        name: 'Porprov',
        year: 2026,
        slug: 'porprov-2026',
        fullName: 'Pekan Olahraga Provinsi (PORPROV) X Bengkulu 2026',
        location: 'Provinsi Bengkulu',
        status: 'Active',
      },
    });

    return { success: true, event: created };
  } catch (err: any) {
    console.error('Error in ensureDefaultPorprovEvent:', err);
    return { success: false, error: err.message };
  }
}

// ── 2. GET ALL EVENTS ────────────────────────────────────────────────────────
export async function getAthleteEvents() {
  try {
    await ensureDefaultPorprovEvent();
    const events = await prisma.athleteEvent.findMany({
      orderBy: [{ year: 'desc' }, { name: 'asc' }],
      include: {
        _count: {
          select: { participations: true },
        },
      },
    });
    return { success: true, events };
  } catch (err: any) {
    console.error('Error in getAthleteEvents:', err);
    return { success: false, error: err.message, events: [] };
  }
}

export async function createAthleteEvent(data: {
  name: string;
  year: number;
  fullName?: string;
  location?: string;
}) {
  try {
    const nameTrimmed = data.name.trim();
    const slug = `${nameTrimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${data.year}`;

    const existing = await prisma.athleteEvent.findFirst({
      where: {
        OR: [
          { slug },
          { name: { equals: nameTrimmed, mode: 'insensitive' }, year: data.year },
        ],
      },
    });

    if (existing) {
      return { success: false, error: `Event ${nameTrimmed} tahun ${data.year} sudah ada.` };
    }

    const created = await prisma.athleteEvent.create({
      data: {
        name: nameTrimmed,
        year: Number(data.year),
        slug,
        fullName: data.fullName?.trim() || `${nameTrimmed} ${data.year}`,
        location: data.location?.trim() || 'Provinsi Bengkulu',
        status: 'Active',
      },
    });

    revalidatePath('/admin/atlet');
    return { success: true, event: created };
  } catch (err: any) {
    console.error('Error in createAthleteEvent:', err);
    return { success: false, error: err.message };
  }
}

export async function updateAthleteEvent(
  id: string,
  data: {
    name?: string;
    year?: number;
    fullName?: string;
    location?: string;
    status?: string;
  }
) {
  try {
    const updated = await prisma.athleteEvent.update({
      where: { id },
      data: {
        name: data.name?.trim(),
        year: data.year ? Number(data.year) : undefined,
        fullName: data.fullName?.trim(),
        location: data.location?.trim(),
        status: data.status,
      },
    });
    revalidatePath('/admin/atlet');
    return { success: true, event: updated };
  } catch (err: any) {
    console.error('Error in updateAthleteEvent:', err);
    return { success: false, error: err.message };
  }
}

export async function deleteAthleteEvent(id: string) {
  try {
    await prisma.athleteEvent.delete({ where: { id } });
    revalidatePath('/admin/atlet');
    return { success: true };
  } catch (err: any) {
    console.error('Error in deleteAthleteEvent:', err);
    return { success: false, error: err.message };
  }
}

// ── 3. ATHLETE MASTER DATA CRUD ──────────────────────────────────────────────
export async function getAthletes(params?: {
  search?: string;
  caborCode?: string;
  isStudent?: boolean;
}) {
  try {
    const where: any = {};

    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { nik: { contains: q } },
        { schoolName: { contains: q, mode: 'insensitive' } },
        { caborName: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (params?.caborCode && params.caborCode !== 'all') {
      where.caborCode = params.caborCode;
    }

    if (typeof params?.isStudent === 'boolean') {
      where.isStudent = params.isStudent;
    }

    const athletes = await prisma.athlete.findMany({
      where,
      orderBy: [{ updatedAt: 'desc' }, { name: 'asc' }],
      include: {
        participations: {
          include: {
            event: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return { success: true, athletes };
  } catch (err: any) {
    console.error('Error in getAthletes:', err);
    return { success: false, error: err.message, athletes: [] };
  }
}

export async function getAthleteById(id: string) {
  try {
    const athlete = await prisma.athlete.findUnique({
      where: { id },
      include: {
        participations: {
          include: {
            event: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!athlete) {
      return { success: false, error: 'Atlet tidak ditemukan' };
    }

    return { success: true, athlete };
  } catch (err: any) {
    console.error('Error in getAthleteById:', err);
    return { success: false, error: err.message };
  }
}

export async function getAthleteByNik(nik: string) {
  try {
    const athlete = await prisma.athlete.findUnique({
      where: { nik: nik.trim() },
      include: {
        participations: {
          include: { event: true },
        },
      },
    });
    return { success: true, athlete };
  } catch (err: any) {
    console.error('Error in getAthleteByNik:', err);
    return { success: false, error: err.message };
  }
}

export async function createAthlete(data: AthleteInput) {
  try {
    // Only name is strictly mandatory
    if (!data.name || !data.name.trim()) {
      return { success: false, error: 'Nama Lengkap atlet wajib diisi!' };
    }

    let nikClean: string | null = null;
    if (data.nik && data.nik.trim()) {
      const clean = data.nik.trim();
      if (!/^\d{16}$/.test(clean)) {
        return { success: false, error: 'NIK harus terdiri dari 16 digit angka sesuai KTP/KK!' };
      }

      // Check uniqueness of NIK (1 atlet = 1 rekam data)
      const existing = await prisma.athlete.findUnique({
        where: { nik: clean },
      });

      if (existing) {
        return {
          success: false,
          error: `Atlet dengan NIK ${clean} sudah terdaftar atas nama "${existing.name}". Silakan perbarui rekam data atlet tersebut.`,
          existingAthleteId: existing.id,
        };
      }
      nikClean = clean;
    }

    const athlete = await prisma.athlete.create({
      data: {
        nik: nikClean,
        name: data.name.trim(),
        gender: data.gender || 'Laki-laki',
        birthPlace: data.birthPlace?.trim() || null,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        address: data.address?.trim() || null,
        phone: data.phone?.trim() || null,
        caborCode: data.caborCode?.trim() || null,
        caborName: data.caborName?.trim() || null,
        photo: data.photo?.trim() || null,
        ktpDoc: data.ktpDoc?.trim() || null,
        kkDoc: data.kkDoc?.trim() || null,
        isStudent: Boolean(data.isStudent),
        schoolName: data.isStudent ? data.schoolName?.trim() || null : null,
        studentCardDoc: data.isStudent ? data.studentCardDoc?.trim() || null : null,
        schoolLetterDoc: data.isStudent ? data.schoolLetterDoc?.trim() || null : null,
        bloodType: data.bloodType || null,
        height: data.height ? Number(data.height) : null,
        weight: data.weight ? Number(data.weight) : null,
        status: data.status || 'Aktif',
      },
    });

    // If an event registration was provided simultaneously
    if (data.eventId && data.categories && data.categories.length > 0) {
      await prisma.athleteParticipation.create({
        data: {
          athleteId: athlete.id,
          eventId: data.eventId,
          caborCode: data.caborCode?.trim() || 'UMUM',
          caborName: data.caborName?.trim() || 'Umum',
          categories: data.categories,
          notes: data.notes?.trim() || null,
          verificationStatus: 'Lengkap',
        },
      });
    }

    revalidatePath('/admin/atlet');
    return { success: true, athlete };
  } catch (err: any) {
    console.error('Error in createAthlete:', err);
    return { success: false, error: err.message };
  }
}

export async function updateAthlete(id: string, data: Partial<AthleteInput>) {
  try {
    const existing = await prisma.athlete.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: 'Rekam data atlet tidak ditemukan.' };
    }

    let nikValue: string | null | undefined = undefined;
    if (data.nik !== undefined) {
      const clean = data.nik.trim();
      if (clean) {
        if (!/^\d{16}$/.test(clean)) {
          return { success: false, error: 'NIK harus berupa 16 digit angka!' };
        }
        const duplicate = await prisma.athlete.findUnique({ where: { nik: clean } });
        if (duplicate && duplicate.id !== id) {
          return { success: false, error: `NIK ${clean} sudah digunakan oleh atlet "${duplicate.name}".` };
        }
        nikValue = clean;
      } else {
        nikValue = null;
      }
    }

    const updated = await prisma.athlete.update({
      where: { id },
      data: {
        nik: nikValue,
        name: data.name ? data.name.trim() : undefined,
        gender: data.gender || undefined,
        birthPlace: data.birthPlace !== undefined ? (data.birthPlace.trim() || null) : undefined,
        birthDate: data.birthDate !== undefined ? (data.birthDate ? new Date(data.birthDate) : null) : undefined,
        address: data.address !== undefined ? (data.address.trim() || null) : undefined,
        phone: data.phone !== undefined ? (data.phone.trim() || null) : undefined,
        caborCode: data.caborCode !== undefined ? (data.caborCode.trim() || null) : undefined,
        caborName: data.caborName !== undefined ? (data.caborName.trim() || null) : undefined,
        photo: data.photo !== undefined ? (data.photo.trim() || null) : undefined,
        ktpDoc: data.ktpDoc !== undefined ? (data.ktpDoc.trim() || null) : undefined,
        kkDoc: data.kkDoc !== undefined ? (data.kkDoc.trim() || null) : undefined,
        isStudent: typeof data.isStudent === 'boolean' ? data.isStudent : undefined,
        schoolName: data.isStudent === false ? null : (data.schoolName !== undefined ? (data.schoolName.trim() || null) : undefined),
        studentCardDoc: data.isStudent === false ? null : (data.studentCardDoc !== undefined ? (data.studentCardDoc.trim() || null) : undefined),
        schoolLetterDoc: data.isStudent === false ? null : (data.schoolLetterDoc !== undefined ? (data.schoolLetterDoc.trim() || null) : undefined),
        bloodType: data.bloodType !== undefined ? data.bloodType : undefined,
        height: data.height !== undefined ? Number(data.height) : undefined,
        weight: data.weight !== undefined ? Number(data.weight) : undefined,
        status: data.status || undefined,
      },
    });

    revalidatePath('/admin/atlet');
    return { success: true, athlete: updated };
  } catch (err: any) {
    console.error('Error in updateAthlete:', err);
    return { success: false, error: err.message };
  }
}

export async function deleteAthlete(id: string) {
  try {
    await prisma.athlete.delete({ where: { id } });
    revalidatePath('/admin/atlet');
    return { success: true };
  } catch (err: any) {
    console.error('Error in deleteAthlete:', err);
    return { success: false, error: err.message };
  }
}

// ── 4. ATHLETE PARTICIPATION (DOSSIER & EVENT REGISTRATION) ──────────────────
export async function registerAthleteToEvent(data: {
  athleteId: string;
  eventId: string;
  caborCode: string;
  caborName: string;
  categories: string[];
  notes?: string;
  registrationNumber?: string;
}) {
  try {
    if (!data.categories || data.categories.length === 0) {
      return { success: false, error: 'Pilih minimal 1 nomor/kategori perlombaan yang diikuti!' };
    }

    const athlete = await prisma.athlete.findUnique({ where: { id: data.athleteId } });
    if (!athlete) {
      return { success: false, error: 'Data atlet tidak ditemukan!' };
    }

    const event = await prisma.athleteEvent.findUnique({ where: { id: data.eventId } });
    if (!event) {
      return { success: false, error: 'Event perlombaan tidak ditemukan!' };
    }

    // Check if already registered in this event -> update categories or create
    const existing = await prisma.athleteParticipation.findUnique({
      where: {
        athleteId_eventId: {
          athleteId: data.athleteId,
          eventId: data.eventId,
        },
      },
    });

    let participation;
    if (existing) {
      participation = await prisma.athleteParticipation.update({
        where: { id: existing.id },
        data: {
          caborCode: data.caborCode,
          caborName: data.caborName,
          categories: data.categories,
          notes: data.notes?.trim() || null,
          registrationNumber: data.registrationNumber?.trim() || existing.registrationNumber,
          verificationStatus: 'Lengkap',
        },
      });
    } else {
      participation = await prisma.athleteParticipation.create({
        data: {
          athleteId: data.athleteId,
          eventId: data.eventId,
          caborCode: data.caborCode,
          caborName: data.caborName,
          categories: data.categories,
          notes: data.notes?.trim() || null,
          registrationNumber: data.registrationNumber?.trim() || null,
          verificationStatus: 'Lengkap',
        },
      });
    }

    revalidatePath('/admin/atlet');
    return { success: true, participation };
  } catch (err: any) {
    console.error('Error in registerAthleteToEvent:', err);
    return { success: false, error: err.message };
  }
}

export async function removeAthleteFromEvent(participationId: string) {
  try {
    await prisma.athleteParticipation.delete({ where: { id: participationId } });
    revalidatePath('/admin/atlet');
    return { success: true };
  } catch (err: any) {
    console.error('Error in removeAthleteFromEvent:', err);
    return { success: false, error: err.message };
  }
}

// ── 5. ROUTE / DIRECTORY EXPLORER FOR "Porprov / 2026 / cabor / file" ─────────
export async function getEventHierarchyData(eventName: string = 'Porprov', yearStr: string = '2026') {
  try {
    await ensureDefaultPorprovEvent();

    const yearNum = parseInt(yearStr, 10) || 2026;
    let event = await prisma.athleteEvent.findFirst({
      where: {
        name: { equals: eventName, mode: 'insensitive' },
        year: yearNum,
      },
      include: {
        participations: {
          include: {
            athlete: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!event) {
      // Fallback: get first available event
      event = await prisma.athleteEvent.findFirst({
        include: {
          participations: {
            include: { athlete: true },
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    }

    if (!event) {
      return { success: false, error: 'Event tidak ditemukan' };
    }

    // Get all registered Cabor from DpwOffice to group properly
    const caborList = await prisma.dpwOffice.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    // Group participations by Cabor
    const caborGroups: Record<string, {
      caborCode: string;
      caborName: string;
      logoUrl: string | null;
      athletes: any[];
      totalCategories: number;
    }> = {};

    // Initialize with existing Cabor offices
    caborList.forEach((c) => {
      caborGroups[c.code] = {
        caborCode: c.code,
        caborName: c.name,
        logoUrl: c.logoUrl,
        athletes: [],
        totalCategories: 0,
      };
    });

    // Populate with actual athlete participations
    event.participations.forEach((p) => {
      if (!caborGroups[p.caborCode]) {
        caborGroups[p.caborCode] = {
          caborCode: p.caborCode,
          caborName: p.caborName,
          logoUrl: null,
          athletes: [],
          totalCategories: 0,
        };
      }
      caborGroups[p.caborCode].athletes.push({
        participationId: p.id,
        categories: p.categories,
        verificationStatus: p.verificationStatus,
        registrationNumber: p.registrationNumber,
        notes: p.notes,
        createdAt: p.createdAt,
        athlete: p.athlete,
      });
      caborGroups[p.caborCode].totalCategories += p.categories.length;
    });

    return {
      success: true,
      event,
      caborGroups: Object.values(caborGroups),
      allCaborList: caborList,
    };
  } catch (err: any) {
    console.error('Error in getEventHierarchyData:', err);
    return { success: false, error: err.message };
  }
}

export async function getCaborDossierData(
  eventName: string,
  yearStr: string,
  caborCodeOrSlug: string
) {
  try {
    const yearNum = parseInt(yearStr, 10) || 2026;
    const event = await prisma.athleteEvent.findFirst({
      where: {
        name: { equals: eventName, mode: 'insensitive' },
        year: yearNum,
      },
    });

    if (!event) {
      return { success: false, error: 'Event tidak ditemukan' };
    }

    const caborCodeClean = decodeURIComponent(caborCodeOrSlug).toUpperCase();

    // Find cabor in DpwOffice or participation
    const caborOffice = await prisma.dpwOffice.findFirst({
      where: {
        OR: [
          { code: { equals: caborCodeClean, mode: 'insensitive' } },
          { name: { contains: caborCodeClean, mode: 'insensitive' } },
        ],
      },
    });

    const targetCode = caborOffice ? caborOffice.code : caborCodeClean;

    const participations = await prisma.athleteParticipation.findMany({
      where: {
        eventId: event.id,
        caborCode: { equals: targetCode, mode: 'insensitive' },
      },
      include: {
        athlete: true,
      },
      orderBy: { athlete: { name: 'asc' } },
    });

    return {
      success: true,
      event,
      caborOffice,
      participations,
      caborCode: targetCode,
      caborName: caborOffice ? caborOffice.name : caborCodeClean,
    };
  } catch (err: any) {
    console.error('Error in getCaborDossierData:', err);
    return { success: false, error: err.message };
  }
}
