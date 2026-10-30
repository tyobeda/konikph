'use client';

import React, { useState, useEffect, useRef } from 'react';
import { formatIndonesianDate, KopSnapshot, SignerItem } from '@/lib/letters';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface LetterPaperPreviewProps {
  paperSize: 'A4' | 'F4';
  letterNumber: string;
  place?: string;
  letterDate: Date | string;
  nature?: string;
  attachments?: string;
  subject: string;
  recipient: string;
  content: string;
  signers: SignerItem[];
  kop?: KopSnapshot | null;
}

export default function LetterPaperPreview({
  paperSize,
  letterNumber,
  place = 'Kepahiang',
  letterDate,
  nature = 'Biasa',
  attachments = '-',
  subject,
  recipient,
  content,
  signers = [],
  kop,
}: LetterPaperPreviewProps) {
  const formattedDate = formatIndonesianDate(letterDate);

  // Pixel base dimensions at 96 DPI
  // A4: 210mm x 297mm ≈ 794px x 1123px
  // F4: 215mm x 330mm ≈ 813px x 1248px
  const paperWidthPx = paperSize === 'F4' ? 813 : 794;
  const paperHeightPx = paperSize === 'F4' ? 1248 : 1123;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(0.75); // Sweet spot 75%
  const [isAutoFit, setIsAutoFit] = useState<boolean>(true);

  // Auto-fit calculation to perfectly match column width on any monitor / laptop
  useEffect(() => {
    if (!isAutoFit) return;

    const calculateAutoFit = () => {
      if (wrapperRef.current) {
        // Account for wrapper padding (32px) and margins
        const availableWidth = wrapperRef.current.clientWidth - 36;
        if (availableWidth > 200) {
          const calculated = Math.min(1, Math.max(0.4, Number((availableWidth / paperWidthPx).toFixed(2))));
          setZoom(calculated);
        }
      }
    };

    calculateAutoFit();
    window.addEventListener('resize', calculateAutoFit);
    return () => window.removeEventListener('resize', calculateAutoFit);
  }, [paperSize, isAutoFit, paperWidthPx]);

  // Group signers by column
  const leftSigners = signers.filter((s) => s.column === 'left');
  const centerSigners = signers.filter((s) => s.column === 'center');
  const rightSigners = signers.filter((s) => s.column === 'right');

  // Fallback default KONI kop if none passed
  const activeKop: KopSnapshot = kop || {
    line1: 'KOMITE OLAHRAGA NASIONAL INDONESIA',
    line2: 'KABUPATEN KEPAHIANG',
    line3: null,
    address: 'Jl. Pelajar, Kel. Pensiunan, Kec. Kepahiang, Kabupaten Kepahiang, Bengkulu 39188',
    contact: 'Website: konikph.site | Email: sekretariat@konikph.site',
    logoLeft: '/uploads/1792673968064_t0rm3q.png',
    logoRight: null,
    borderStyle: 'double',
  };

  const renderSignerColumn = (columnSigners: SignerItem[], defaultAlign: 'left' | 'center' | 'right') => {
    if (columnSigners.length === 0) {
      return <div className="min-h-[140px]" />;
    }

    return (
      <div className="flex flex-col gap-6">
        {columnSigners.map((signer, idx) => (
          <div key={idx} className="flex flex-col items-center text-center">
            <p className="font-semibold text-[13px] leading-tight text-slate-900 min-h-[36px] flex items-center justify-center">
              {signer.position}
            </p>

            {/* Signature & Stamp container */}
            <div className="relative w-44 h-24 my-1 flex items-center justify-center">
              {/* Signature Image */}
              {signer.signatureUrl ? (
                <img
                  src={signer.signatureUrl}
                  alt={`TTD ${signer.name}`}
                  className="max-h-20 max-w-[150px] object-contain relative z-10"
                />
              ) : (
                <div className="signature-placeholder h-16 w-full flex items-center justify-center text-[11px] text-slate-300 italic border border-dashed border-slate-200 rounded select-none">
                  [Tanda Tangan]
                </div>
              )}

              {/* Stamp / Cap Image (Overlapped slightly to the left) */}
              {signer.stampUrl && (
                <img
                  src={signer.stampUrl}
                  alt={`Cap ${signer.name}`}
                  className="absolute w-24 h-24 object-contain left-2 top-0 mix-blend-multiply opacity-90 z-20 pointer-events-none"
                />
              )}
            </div>

            <p className="font-bold underline text-[13px] text-slate-900 leading-tight">
              {signer.name || '(Nama Pejabat)'}
            </p>
            {signer.identifier && (
              <p className="text-[11px] text-slate-700 leading-tight mt-0.5">
                {signer.identifier}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      ref={wrapperRef}
      className="letter-preview-wrapper flex flex-col items-center w-full bg-slate-200/80 dark:bg-slate-950/80 rounded-2xl p-4 overflow-hidden border border-slate-300/60 dark:border-slate-800"
    >
      {/* Dynamic Print Stylesheet for exact paper dimensions */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .letter-body-content table {
          width: 100% !important;
          max-width: 100% !important;
          border-collapse: collapse !important;
          table-layout: fixed !important;
          word-break: break-word !important;
        }
        .letter-body-content p {
          margin-bottom: 0.6rem;
        }
        @media print {
          body * {
            visibility: hidden;
          }
          .letter-paper-printable, .letter-paper-printable * {
            visibility: visible;
          }
          .letter-preview-wrapper,
          .letter-preview-scale-wrapper {
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            border: none !important;
          }
          .letter-paper-printable {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            min-height: 100% !important;
            margin: 0 !important;
            padding: 15mm 20mm !important;
            transform: none !important;
            box-shadow: none !important;
            background: white !important;
            border: none !important;
          }
          .no-print, .letter-zoom-bar, .signature-placeholder {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            border: none !important;
          }
          @page {
            size: ${paperSize === 'F4' ? '215mm 330mm' : 'A4 portrait'};
            margin: 0;
          }
        }
      `}} />

      {/* ZOOM & SCALE CONTROLS TOOLBAR */}
      <div className="letter-zoom-bar no-print w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-300/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5 font-medium">
          <span>Skala Pratinjau:</span>
          <span className="font-bold text-slate-900 dark:text-white px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700 shadow-2xs">
            {Math.round(zoom * 100)}%
          </span>
          {isAutoFit && (
            <span className="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-bold">
              Auto Pas Kolom
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setIsAutoFit(false);
              setZoom((prev) => Math.max(0.4, Number((prev - 0.05).toFixed(2))));
            }}
            className="p-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-300 dark:border-slate-700 transition"
            title="Perkecil (-5%)"
          >
            <ZoomOut size={13} />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoFit(false);
              setZoom(0.75);
            }}
            className={`px-2 py-1 rounded-lg border text-xs font-semibold transition ${
              !isAutoFit && zoom === 0.75
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            75%
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoFit(false);
              setZoom(1.0);
            }}
            className={`px-2 py-1 rounded-lg border text-xs font-semibold transition ${
              !isAutoFit && zoom === 1.0
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            100%
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoFit(true);
            }}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition flex items-center gap-1 ${
              isAutoFit
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
            title="Otomatis menyesuaikan lebar kolom layar Anda"
          >
            <Maximize2 size={12} />
            <span>Pas Layar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoFit(false);
              setZoom((prev) => Math.min(1.25, Number((prev + 0.05).toFixed(2))));
            }}
            className="p-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-300 dark:border-slate-700 transition"
            title="Perbesar (+5%)"
          >
            <ZoomIn size={13} />
          </button>
        </div>
      </div>

      {/* SIZING WRAPPER (Preserves exact scaled bounding box) */}
      <div
        className="letter-preview-scale-wrapper relative mx-auto transition-all duration-150"
        style={{
          width: `${paperWidthPx * zoom}px`,
          height: `${paperHeightPx * zoom}px`,
        }}
      >
        {/* The True Paper Sheet (Rendered at exact print resolution, scaled with CSS transform) */}
        <div
          className="letter-paper-printable bg-white text-black shadow-2xl transition-all duration-200 border border-slate-200 font-serif leading-relaxed select-text"
          style={{
            width: `${paperWidthPx}px`,
            minHeight: `${paperHeightPx}px`,
            padding: paperSize === 'F4' ? '65px 70px 75px 70px' : '55px 70px 65px 70px',
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            boxSizing: 'border-box',
            color: '#000000',
          }}
        >
          {/* ========================================================= */}
          {/* KOP SURAT                                                 */}
          {/* ========================================================= */}
          <div className="relative flex items-center justify-between pb-2">
            {/* Logo Kiri */}
            <div className="w-24 flex items-center justify-center shrink-0">
              {activeKop.logoLeft ? (
                <img
                  src={activeKop.logoLeft}
                  alt="Logo Kiri"
                  className="h-20 w-auto max-w-[90px] object-contain"
                />
              ) : (
                <div className="w-20" />
              )}
            </div>

            {/* Teks Kop Tengah */}
            <div className="flex-1 text-center px-3">
              <h3 className="font-bold text-[14px] tracking-wide uppercase leading-tight font-sans">
                {activeKop.line1}
              </h3>
              <h2 className="font-extrabold text-[17px] tracking-wider uppercase leading-tight font-sans text-red-700">
                {activeKop.line2}
              </h2>
              {activeKop.line3 && (
                <h4 className="font-bold text-[13px] tracking-wide uppercase leading-tight font-sans mt-0.5">
                  {activeKop.line3}
                </h4>
              )}
              <p className="text-[10.5px] leading-tight text-slate-700 font-sans mt-1">
                {activeKop.address}
              </p>
              {activeKop.contact && (
                <p className="text-[10px] leading-tight text-slate-600 font-sans mt-0.5">
                  {activeKop.contact}
                </p>
              )}
            </div>

            {/* Logo Kanan (Opsional) */}
            <div className="w-24 flex items-center justify-center shrink-0">
              {activeKop.logoRight ? (
                <img
                  src={activeKop.logoRight}
                  alt="Logo Kanan"
                  className="h-20 w-auto max-w-[90px] object-contain"
                />
              ) : (
                <div className="w-20" />
              )}
            </div>
          </div>

          {/* Garis Pembatas Kop Khas Surat Dinas (Garis Ganda) */}
          <div className="w-full mb-6">
            <div className="border-b-[3px] border-black w-full mb-[2px]" />
            <div className="border-b-[1px] border-black w-full" />
          </div>

          {/* ========================================================= */}
          {/* HEADER SURAT (Nomor, Tanggal, Perihal, Tujuan)            */}
          {/* ========================================================= */}
          <div className="flex justify-between items-start text-[13px] mb-6">
            {/* Sisi Kiri: Nomor, Sifat, Lampiran, Hal */}
            <table className="text-[13px] leading-normal">
              <tbody>
                <tr>
                  <td className="w-20 font-medium">Nomor</td>
                  <td className="w-3 text-center">:</td>
                  <td className="font-semibold">{letterNumber || '.../.../.../...'}</td>
                </tr>
                <tr>
                  <td className="font-medium">Sifat</td>
                  <td className="text-center">:</td>
                  <td>{nature || 'Biasa'}</td>
                </tr>
                <tr>
                  <td className="font-medium">Lampiran</td>
                  <td className="text-center">:</td>
                  <td>{attachments || '-'}</td>
                </tr>
                <tr>
                  <td className="font-medium align-top">Hal</td>
                  <td className="text-center align-top">:</td>
                  <td className="font-bold align-top underline">
                    {subject || '(Perihal Surat)'}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Sisi Kanan: Tempat, Tanggal */}
            <div className="text-right text-[13px]">
              <p>
                {place}, {formattedDate || '... ............... 2026'}
              </p>
            </div>
          </div>

          {/* ========================================================= */}
          {/* PENERIMA SURAT (Kepada Yth.)                               */}
          {/* ========================================================= */}
          <div className="text-[13px] mb-6 leading-relaxed">
            <p>Kepada Yth.</p>
            <div className="font-semibold whitespace-pre-line pl-4">
              {recipient || '(Nama Penerima / Pejabat / Lembaga)'}
            </div>
            <p className="pl-4">di -</p>
            <p className="pl-8 font-medium">Tempat</p>
          </div>

          {/* ========================================================= */}
          {/* ISI SURAT (WYSIWYG CONTENT)                               */}
          {/* ========================================================= */}
          <div
            className="letter-body-content text-[13px] text-justify leading-relaxed mb-8 min-h-[160px]"
            dangerouslySetInnerHTML={{
              __html:
                content ||
                `<p>Dengan hormat,</p><p>Sehubungan dengan pelaksanaan agenda kegiatan Komite Olahraga Nasional Indonesia (KONI) Kabupaten Kepahiang, bersama surat ini kami sampaikan...</p>`,
            }}
          />

          {/* ========================================================= */}
          {/* PENANDATANGAN (MULTI-SIGNER FLEKSIBEL: MAKS 3 KOLOM)       */}
          {/* ========================================================= */}
          <div className="mt-8 pt-4">
            <div className="grid grid-cols-3 gap-4 text-center items-end">
              {/* Kolom 1 (Kiri) */}
              <div>{renderSignerColumn(leftSigners, 'left')}</div>

              {/* Kolom 2 (Tengah) */}
              <div>{renderSignerColumn(centerSigners, 'center')}</div>

              {/* Kolom 3 (Kanan) */}
              <div>{renderSignerColumn(rightSigners, 'right')}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
