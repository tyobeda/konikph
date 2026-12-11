import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  convertReportToPublicData,
  validateAndNormalizePrestasiJson,
} from '@/lib/prestasiReport';
import type { PrestasiRecord, TournamentEvent } from '@/lib/prestasiData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const reports = await prisma.prestasiReport.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: 'desc' }, { year: 'desc' }, { updatedAt: 'desc' }],
    });

    const events: TournamentEvent[] = [];
    const records: PrestasiRecord[] = [];

    for (const r of reports) {
      try {
        const normalized = validateAndNormalizePrestasiJson(r.payload);
        const converted = convertReportToPublicData(normalized);
        events.push(converted.event);
        records.push(...converted.records);
      } catch (e) {
        console.error('Invalid report payload skipped:', r.id, e);
      }
    }

    return NextResponse.json({
      success: true,
      source: 'database',
      events,
      records,
    });
  } catch (error: any) {
    console.error('Error fetching public prestasi data:', error);
    return NextResponse.json({
      success: false,
      source: 'database',
      events: [],
      records: [],
    });
  }
}
