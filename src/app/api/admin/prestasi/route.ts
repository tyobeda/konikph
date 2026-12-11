import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';
import { validateAndNormalizePrestasiJson } from '@/lib/prestasiReport';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'Super Admin' && session.role !== 'Admin')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const reports = await prisma.prestasiReport.findMany({
      orderBy: [{ year: 'desc' }, { updatedAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: reports });
  } catch (error: any) {
    console.error('Error fetching prestasi reports:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal memuat laporan' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'Super Admin' && session.role !== 'Admin')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const rawJson = body?.payload ?? body?.json ?? body;
    const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    const normalized = validateAndNormalizePrestasiJson(parsed);

    const isPublished = body?.isPublished !== undefined ? Boolean(body.isPublished) : true;
    const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : false;

    const saved = await prisma.prestasiReport.upsert({
      where: { slug: normalized.event.slug },
      create: {
        slug: normalized.event.slug,
        title: normalized.event.name,
        shortName: normalized.event.shortName,
        year: normalized.event.year,
        level: normalized.event.level || 'Provinsi',
        status: normalized.event.status || 'Selesai',
        isPublished,
        isFeatured,
        payload: normalized as any,
        kopId: body?.kopId || null,
        signerLeftId: body?.signerLeftId || null,
        signerRightId: body?.signerRightId || null,
      },
      update: {
        title: normalized.event.name,
        shortName: normalized.event.shortName,
        year: normalized.event.year,
        level: normalized.event.level || 'Provinsi',
        status: normalized.event.status || 'Selesai',
        isPublished,
        payload: normalized as any,
        ...(body?.kopId !== undefined ? { kopId: body.kopId || null } : {}),
        ...(body?.signerLeftId !== undefined ? { signerLeftId: body.signerLeftId || null } : {}),
        ...(body?.signerRightId !== undefined ? { signerRightId: body.signerRightId || null } : {}),
      },
    });

    revalidatePath('/prestasi');
    revalidatePath(`/prestasi/${saved.slug}`);

    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    console.error('Error importing prestasi JSON:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengimpor JSON prestasi.' },
      { status: 400 }
    );
  }
}
