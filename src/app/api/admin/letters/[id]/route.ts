import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const letter = await prisma.letter.findUnique({
      where: { id },
      include: { kop: true },
    });

    if (!letter) {
      return NextResponse.json({ success: false, error: 'Surat tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: letter });
  } catch (error: any) {
    console.error('Error fetching letter:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const {
      paperSize,
      letterNumber,
      sequenceNumber,
      place,
      letterDate,
      nature,
      attachments,
      subject,
      recipient,
      content,
      signers,
      kopId,
      status,
      notes,
    } = body;

    const parsedDate = letterDate ? new Date(letterDate) : undefined;
    const year = parsedDate ? parsedDate.getFullYear() : undefined;

    // Refresh kop snapshot if kopId changed
    let kopSnapshotUpdate = undefined;
    if (kopId) {
      const kopData = await prisma.letterKop.findUnique({ where: { id: kopId } });
      if (kopData) {
        kopSnapshotUpdate = {
          name: kopData.name,
          logoLeft: kopData.logoLeft,
          logoRight: kopData.logoRight,
          line1: kopData.line1,
          line2: kopData.line2,
          line3: kopData.line3,
          address: kopData.address,
          contact: kopData.contact,
          borderStyle: kopData.borderStyle,
        };
      }
    }

    const updated = await prisma.letter.update({
      where: { id },
      data: {
        ...(paperSize ? { paperSize: paperSize === 'F4' ? 'F4' : 'A4' } : {}),
        ...(letterNumber ? { letterNumber: letterNumber.trim() } : {}),
        ...(sequenceNumber ? { sequenceNumber } : {}),
        ...(year ? { year } : {}),
        ...(place ? { place: place.trim() } : {}),
        ...(parsedDate ? { letterDate: parsedDate } : {}),
        ...(nature ? { nature: nature.trim() } : {}),
        ...(attachments !== undefined ? { attachments: attachments.trim() } : {}),
        ...(subject ? { subject: subject.trim() } : {}),
        ...(recipient ? { recipient: recipient.trim() } : {}),
        ...(content !== undefined ? { content } : {}),
        ...(signers !== undefined ? { signers } : {}),
        ...(kopId !== undefined ? { kopId } : {}),
        ...(kopSnapshotUpdate ? { kopSnapshot: kopSnapshotUpdate } : {}),
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes: notes?.trim() || null } : {}),
      },
      include: {
        kop: true,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Error updating letter:', error);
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
    await prisma.letter.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting letter:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

