import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';
import { generateLetterNumberSuggestion } from '@/lib/letters';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const yearParam = searchParams.get('year') || '';

    const where: any = {};

    if (search.trim()) {
      where.OR = [
        { letterNumber: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
        { recipient: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'All') {
      where.status = status;
    }

    if (yearParam && yearParam !== 'All') {
      where.year = parseInt(yearParam, 10);
    }

    const letters = await prisma.letter.findMany({
      where,
      include: {
        kop: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: letters });
  } catch (error: any) {
    console.error('Error fetching letters:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      paperSize = 'A4',
      letterNumber,
      sequenceNumber,
      place = 'Kepahiang',
      letterDate,
      nature = 'Biasa',
      attachments = '-',
      subject,
      recipient,
      content,
      signers = [],
      kopId,
      status = 'Draft',
      notes,
    } = body;

    if (!subject || !recipient) {
      return NextResponse.json({ success: false, error: 'Perihal dan Penerima wajib diisi.' }, { status: 400 });
    }

    const parsedDate = letterDate ? new Date(letterDate) : new Date();
    const year = parsedDate.getFullYear();

    // Determine sequence number if not explicitly passed
    let finalSeq = sequenceNumber;
    if (!finalSeq) {
      const maxSeq = await prisma.letter.aggregate({
        _max: { sequenceNumber: true },
        where: { year },
      });
      finalSeq = (maxSeq._max.sequenceNumber || 0) + 1;
    }

    // Determine letter number if left blank
    let finalLetterNumber = letterNumber?.trim();
    if (!finalLetterNumber) {
      finalLetterNumber = generateLetterNumberSuggestion(finalSeq, parsedDate);
    }

    // Capture kop snapshot
    let kopSnapshot = null;
    let selectedKopId = kopId;
    if (!selectedKopId) {
      const defaultKop = await prisma.letterKop.findFirst({ where: { isDefault: true } });
      if (defaultKop) selectedKopId = defaultKop.id;
    }

    if (selectedKopId) {
      const kopData = await prisma.letterKop.findUnique({ where: { id: selectedKopId } });
      if (kopData) {
        kopSnapshot = {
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

    const newLetter = await prisma.letter.create({
      data: {
        paperSize: paperSize === 'F4' ? 'F4' : 'A4',
        letterNumber: finalLetterNumber,
        sequenceNumber: finalSeq,
        year,
        place: place?.trim() || 'Kepahiang',
        letterDate: parsedDate,
        nature: nature?.trim() || 'Biasa',
        attachments: attachments?.trim() || '-',
        subject: subject.trim(),
        recipient: recipient.trim(),
        content: content || '',
        signers: signers || [],
        kopId: selectedKopId || null,
        kopSnapshot: kopSnapshot || undefined,
        status: status || 'Draft',
        notes: notes?.trim() || null,
      },
      include: {
        kop: true,
      },
    });

    return NextResponse.json({ success: true, data: newLetter });
  } catch (error: any) {
    console.error('Error creating letter:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

