'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import LetterEditorForm from '@/components/admin/letters/LetterEditorForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function EditSuratPage() {
  const params = useParams();
  const id = params?.id as string;

  const [letter, setLetter] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchLetter = async () => {
      try {
        const res = await fetch(`/api/admin/letters/${id}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Surat tidak ditemukan');
        setLetter(data.data);
      } catch (err: any) {
        setError(err.message || 'Gagal memuat surat');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLetter();
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-500 text-sm">
        Memuat data surat...
      </div>
    );
  }

  if (error || !letter) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-red-500 font-semibold">{error || 'Surat tidak ditemukan'}</p>
        <Link
          href="/admin/surat"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Daftar Surat</span>
        </Link>
      </div>
    );
  }

  return <LetterEditorForm initialLetter={letter} isEditing />;
}

