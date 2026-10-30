import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    let kops = await prisma.letterKop.findMany({
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    // Auto-seed initial default KONI Kepahiang kop if table is completely empty
    if (kops.length === 0) {
      const defaultKop = await prisma.letterKop.create({
        data: {
          name: 'Kop Resmi KONI Kabupaten Kepahiang',
          isDefault: true,
          logoLeft: '/uploads/1792673968064_t0rm3q.png',
          logoRight: null,
          line1: 'KOMITE OLAHRAGA NASIONAL INDONESIA',
          line2: 'KABUPATEN KEPAHIANG',
          line3: null,
          address: 'Jl. Pelajar, Kel. Pensiunan, Kec. Kepahiang, Kabupaten Kepahiang, Bengkulu 39188',
          contact: 'Website: konikph.site | Email: sekretariat@konikph.site',
          borderStyle: 'double',
        },
      });
      kops = [defaultKop];
    }

    return NextResponse.json({ success: true, data: kops });
  } catch (error: any) {
    console.error('Error fetching letter kops:', error);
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
    const { name, caborCode, isDefault, logoLeft, logoRight, line1, line2, line3, address, contact, borderStyle } = body;

    if (!name || !line1 || !line2 || !address) {
      return NextResponse.json({ success: false, error: 'Nama kop, baris instansi 1 & 2, serta alamat wajib diisi.' }, { status: 400 });
    }

    if (isDefault) {
      // Unset previous defaults
      await prisma.letterKop.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const newKop = await prisma.letterKop.create({
      data: {
        name,
        caborCode: caborCode?.trim() || null,
        isDefault: Boolean(isDefault),
        logoLeft: logoLeft?.trim() || null,
        logoRight: logoRight?.trim() || null,
        line1: line1.trim(),
        line2: line2.trim(),
        line3: line3?.trim() || null,
        address: address.trim(),
        contact: contact?.trim() || null,
        borderStyle: borderStyle || 'double',
      },
    });

    return NextResponse.json({ success: true, data: newKop });
  } catch (error: any) {
    console.error('Error creating letter kop:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

