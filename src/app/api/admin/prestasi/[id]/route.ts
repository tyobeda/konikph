import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';
import { validateAndNormalizePrestasiJson } from '@/lib/prestasiReport';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'Super Admin' && session.role !== 'Admin')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const report = await prisma.prestasiReport.findUnique({ where: { id } });
    if (!report) {
      return NextResponse.json({ success: false, error: 'Laporan tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'Super Admin' && session.role !== 'Admin')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const updateData: any = {};
    if (body.isPublished !== undefined) updateData.isPublished = Boolean(body.isPublished);
    if (body.isFeatured !== undefined) updateData.isFeatured = Boolean(body.isFeatured);
    if (body.kopId !== undefined) updateData.kopId = body.kopId || null;
    if (body.signerLeftId !== undefined) updateData.signerLeftId = body.signerLeftId || null;
    if (body.signerRightId !== undefined) updateData.signerRightId = body.signerRightId || null;

    if (body.payload !== undefined) {
      const normalized = validateAndNormalizePrestasiJson(body.payload);
      updateData.payload = normalized as any;
      updateData.title = normalized.event.name;
      updateData.shortName = normalized.event.shortName;
      updateData.year = normalized.event.year;
      updateData.level = normalized.event.level || 'Provinsi';
      updateData.status = normalized.event.status || 'Selesai';
    }

    const updated = await prisma.prestasiReport.update({
      where: { id },
      data: updateData,
    });

    revalidatePath('/prestasi');
    revalidatePath(`/prestasi/${updated.slug}`);

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Gagal memperbarui laporan' }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'Super Admin' && session.role !== 'Admin')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const deleted = await prisma.prestasiReport.delete({ where: { id } });

    revalidatePath('/prestasi');
    revalidatePath(`/prestasi/${deleted.slug}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Gagal menghapus laporan' }, { status: 400 });
  }
}
