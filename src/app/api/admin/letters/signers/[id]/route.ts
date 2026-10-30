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
    const { name, position, identifier, signatureUrl, stampUrl, caborCode } = body;

    const updated = await prisma.letterSigner.update({
      where: { id },
      data: {
        name: name?.trim(),
        position: position?.trim(),
        identifier: identifier?.trim() || null,
        signatureUrl: signatureUrl?.trim() || null,
        stampUrl: stampUrl?.trim() || null,
        caborCode: caborCode?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Error updating signer:', error);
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
    await prisma.letterSigner.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting signer:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

