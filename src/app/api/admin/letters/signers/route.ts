import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/serverAuth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const signers = await prisma.letterSigner.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: signers });
  } catch (error: any) {
    console.error('Error fetching signers:', error);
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
    const { name, position, identifier, signatureUrl, stampUrl, caborCode } = body;

    if (!name || !position) {
      return NextResponse.json({ success: false, error: 'Nama dan Jabatan wajib diisi.' }, { status: 400 });
    }

    const newSigner = await prisma.letterSigner.create({
      data: {
        name: name.trim(),
        position: position.trim(),
        identifier: identifier?.trim() || null,
        signatureUrl: signatureUrl?.trim() || null,
        stampUrl: stampUrl?.trim() || null,
        caborCode: caborCode?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, data: newSigner });
  } catch (error: any) {
    console.error('Error creating signer:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

