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
    const yearParam = searchParams.get('year');
    const orgCode = searchParams.get('orgCode') || 'KONI-KPH';
    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();

    const maxSeq = await prisma.letter.aggregate({
      _max: { sequenceNumber: true },
      where: { year },
    });

    const nextSeq = (maxSeq._max.sequenceNumber || 0) + 1;
    const suggestedNumber = generateLetterNumberSuggestion(nextSeq, new Date(), orgCode);

    return NextResponse.json({
      success: true,
      sequenceNumber: nextSeq,
      suggestedNumber,
      year,
    });
  } catch (error: any) {
    console.error('Error calculating next letter number:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

