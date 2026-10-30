import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, caborCode, isDefault, logoLeft, logoRight, line1, line2, line3, address, contact, borderStyle } = body;

    if (isDefault) {
      // Unset previous defaults
      await prisma.letterKop.updateMany({
        where: { id: { not: id }, isDefault: true },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.letterKop.update({
      where: { id },
      data: {
        name,
        caborCode: caborCode?.trim() || null,
        isDefault: Boolean(isDefault),
        logoLeft: logoLeft?.trim() || null,
        logoRight: logoRight?.trim() || null,
        line1: line1?.trim(),
        line2: line2?.trim(),
        line3: line3?.trim() || null,
        address: address?.trim(),
        contact: contact?.trim() || null,
        borderStyle: borderStyle || 'double',
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Error updating letter kop:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const count = await prisma.letterKop.count();
    if (count <= 1) {
      return NextResponse.json({ success: false, error: 'Tidak dapat menghapus kop terakhir.' }, { status: 400 });
    }

    await prisma.letterKop.delete({ where: { id } });

    // Ensure at least one default exists
    const hasDefault = await prisma.letterKop.findFirst({ where: { isDefault: true } });
    if (!hasDefault) {
      const first = await prisma.letterKop.findFirst();
      if (first) {
        await prisma.letterKop.update({ where: { id: first.id }, data: { isDefault: true } });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting letter kop:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

