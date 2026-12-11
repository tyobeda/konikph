'use client';

import React from 'react';
import {
  computeCaborDetail,
  computeRekapData,
  PrestasiReportJson,
  RekapCaborGroup,
} from '@/lib/prestasiReport';
import type { KopData } from '@/components/admin/letters/KopManagerModal';
import type { SignerData } from '@/components/admin/letters/SignerManagerModal';

interface PrestasiDocumentPreviewProps {
  payload: PrestasiReportJson;
  docType: 'rekap' | 'laporan' | 'laporan-all';
  selectedCaborIndex: number; // -1 = Semua Cabor (multi-page)
  kop: KopData | null;
  signerLeft: SignerData | null;
  signerRight: SignerData | null;
  paperSize?: 'A4' | 'F4';
  zoom?: number;
}

function DocumentKopHeader({ kop }: { kop: KopData | null }) {
  const line1 = kop?.line1 || 'KOMITE OLAHRAGA NASIONAL INDONESIA';
  const line2 = kop?.line2 || 'KONI KABUPATEN KEPAHIANG';
  const line3 = kop?.line3 || 'PROVINSI BENGKULU';
  const address = kop?.address || 'Kantor: GOR Tebat Monok, Jl. Lintas Kepahiang - Bengkulu';
  const contact = kop?.contact || '';
  const logoLeft = kop?.logoLeft || '/uploads/1792673968064_t0rm3q.png';
  const logoRight = kop?.logoRight || null;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between gap-3 pb-2.5">
        {/* Logo Kiri */}
        <div className="w-16 h-16 flex items-center justify-center shrink-0">
          {logoLeft ? (
            <img
              src={logoLeft}
              alt="Logo Kiri"
              className="max-w-full max-h-full object-contain"
            />
          ) : null}
        </div>

        {/* Teks Kop Tengah */}
        <div className="flex-1 text-center leading-tight">
          <div className="text-[13px] font-bold tracking-wide text-slate-900 uppercase">
            {line1}
          </div>
          <div className="text-[14px] font-extrabold tracking-wide text-slate-900 uppercase mt-0.5">
            {line2}
          </div>
          {line3 && (
            <div className="text-[12px] font-bold tracking-wide text-slate-800 uppercase mt-0.5">
              {line3}
            </div>
          )}
          <div className="text-[10px] text-slate-600 mt-1">{address}</div>
          {contact && <div className="text-[9.5px] text-slate-500">{contact}</div>}
        </div>

        {/* Logo Kanan */}
        <div className="w-16 h-16 flex items-center justify-center shrink-0">
          {logoRight ? (
            <img
              src={logoRight}
              alt="Logo Kanan"
              className="max-w-full max-h-full object-contain"
            />
          ) : null}
        </div>
      </div>

      {/* Garis Pemisah Kop */}
      <div
        className={
          kop?.borderStyle === 'single'
            ? 'border-b border-slate-900'
            : kop?.borderStyle === 'thick'
            ? 'border-b-[3px] border-slate-900'
            : 'border-b-[2.5px] border-double border-slate-900'
        }
      />
    </div>
  );
}

function DocumentSignatureBlock({
  signerLeft,
  signerRight,
  dateText,
  showMengetahui,
}: {
  signerLeft: SignerData | null;
  signerRight: SignerData | null;
  dateText?: string;
  showMengetahui?: boolean;
}) {
  const renderSigner = (signer: SignerData | null, fallbackPosition: string, withStamp: boolean) => {
    if (!signer) {
      return (
        <div className="flex flex-col items-center text-center min-w-[180px]">
          <p className="text-[11px] font-medium text-slate-800 mb-14">{fallbackPosition}</p>
          <p className="text-[11px] font-bold text-slate-800 underline underline-offset-2">
            ( ........................................ )
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center text-center min-w-[200px]">
        <p className="text-[11px] font-medium text-slate-800">{signer.position}</p>
        <div className="relative h-16 w-44 my-1 flex items-center justify-center">
          {withStamp && signer.stampUrl && (
            <img
              src={signer.stampUrl}
              alt="Cap Stempel"
              className="absolute h-20 w-20 object-contain pointer-events-none select-none"
              style={{ right: '10px', top: '-10px', transform: 'rotate(-8deg)', opacity: 0.92 }}
            />
          )}
          {signer.signatureUrl && (
            <img
              src={signer.signatureUrl}
              alt={`TTD ${signer.name}`}
              className="relative z-10 max-h-14 max-w-[140px] object-contain pointer-events-none select-none"
            />
          )}
        </div>
        <p className="text-[11px] font-bold text-slate-900 underline underline-offset-2">
          {signer.name}
        </p>
        {signer.identifier && (
          <p className="text-[9.5px] text-slate-600 mt-0.5">{signer.identifier}</p>
        )}
      </div>
    );
  };

  return (
    <div className="mt-6">
      {dateText && (
        <div className="text-center text-[11px] text-slate-800 mb-1">{dateText}</div>
      )}
      {showMengetahui && (
        <div className="text-center text-[11px] text-slate-800 mb-3">Mengetahui,</div>
      )}

      <div className="flex items-start justify-around gap-8 pt-2">
        {renderSigner(signerLeft, 'Sekretaris', false)}
        {renderSigner(signerRight, 'Ketua', true)}
      </div>
    </div>
  );
}

export default function PrestasiDocumentPreview({
  payload,
  docType,
  selectedCaborIndex,
  kop,
  signerLeft,
  signerRight,
  paperSize = 'A4',
  zoom = 1,
}: PrestasiDocumentPreviewProps) {
  const rekap = computeRekapData(payload);
  const docMeta = payload.document || {};
  const cleanSubtitle =
    docMeta.subtitle && !/contoh|simulasi|bukan hasil resmi/i.test(docMeta.subtitle)
      ? docMeta.subtitle
      : '';
  const paperWidthMm = 210;
  const paperMinHeightMm = paperSize === 'F4' ? 330 : 297;

  // Paginate Rekap Semua Cabor into A4 / F4 pages
  const rekapPages = React.useMemo(() => {
    const firstPageMaxRows = paperSize === 'F4' ? 28 : 23;
    const nextPageMaxRows = paperSize === 'F4' ? 36 : 31;
    const signatureReserveRows = 7;

    const pages: RekapCaborGroup[][] = [[]];
    let currentRows = 0;

    const getMaxForPage = (pageIdx: number) =>
      pageIdx === 0 ? firstPageMaxRows : nextPageMaxRows;

    for (const group of rekap.groups) {
      let remainingRows = [...group.rows];
      let isContinued = false;

      while (remainingRows.length > 0) {
        const pageIdx = pages.length - 1;
        const maxRows = getMaxForPage(pageIdx);
        const available = maxRows - currentRows;

        if (remainingRows.length <= available) {
          pages[pageIdx].push({
            ...group,
            cabor: isContinued ? `${group.cabor} (lanj.)` : group.cabor,
            rows: remainingRows,
          });
          currentRows += remainingRows.length;
          remainingRows = [];
        } else if (currentRows === 0 || available >= 3) {
          // Fit what we can on this page if there's enough room (or if page is empty)
          const takeCount = Math.max(1, available);
          pages[pageIdx].push({
            ...group,
            cabor: isContinued ? `${group.cabor} (lanj.)` : group.cabor,
            rows: remainingRows.slice(0, takeCount),
          });
          remainingRows = remainingRows.slice(takeCount);
          isContinued = true;
          pages.push([]);
          currentRows = 0;
        } else {
          // Move whole group to next page to avoid awkward 1-2 row split
          pages.push([]);
          currentRows = 0;
        }
      }
    }

    // Ensure last page has enough room for TOTAL row + footnote + signatures
    const lastIdx = pages.length - 1;
    const lastPage = pages[lastIdx];
    const lastPageRowCount = lastPage.reduce((sum, g) => sum + g.rows.length, 0);
    const maxWithSignature = getMaxForPage(lastIdx) - signatureReserveRows;

    if (lastPageRowCount > maxWithSignature) {
      if (lastPage.length > 1) {
        const movedGroup = lastPage.pop()!;
        pages.push([movedGroup]);
      } else {
        // Single large group filled the last page; add a dedicated signature page
        pages.push([]);
      }
    }

    return pages;
  }, [rekap.groups, paperSize]);

  const caborsToRender =
    docType === 'laporan-all'
      ? payload.cabors
      : docType === 'laporan'
      ? selectedCaborIndex === -1
        ? payload.cabors
        : payload.cabors[selectedCaborIndex]
        ? [payload.cabors[selectedCaborIndex]]
        : payload.cabors.slice(0, 1)
      : [];

  return (
    <div
      className="prestasi-print-root flex flex-col items-center gap-6 print:gap-0 print:block"
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: 'top center',
      }}
    >
      {/* ===================================================================== */}
      {/* DOKUMEN 1: REKAP PENCAPAIAN CABANG OLAHRAGA (DIPISAH PER A4/F4)       */}
      {/* ===================================================================== */}
      {docType === 'rekap' &&
        rekapPages.map((pageGroups, pageIdx) => {
          const isFirstPage = pageIdx === 0;
          const isLastPage = pageIdx === rekapPages.length - 1;

          return (
            <React.Fragment key={`rekap-page-${pageIdx}`}>
              {rekapPages.length > 1 && (
                <div className="print:hidden text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Halaman {pageIdx + 1} dari {rekapPages.length} — Rekap Pencapaian Cabor
                </div>
              )}
              <div
                className={`prestasi-paper bg-white text-slate-900 shadow-xl print:shadow-none mx-auto flex flex-col justify-between ${
                  !isLastPage ? 'prestasi-page-break' : ''
                }`}
                style={{
                  width: `${paperWidthMm}mm`,
                  minHeight: `${paperMinHeightMm}mm`,
                  padding: '14mm 15mm',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                }}
              >
                <div>
                  {isFirstPage ? (
                    <>
                      <DocumentKopHeader kop={kop} />

                      {/* Judul Dokumen */}
                      <div className="text-center mb-4">
                        <h1 className="text-[14px] font-extrabold uppercase tracking-wide text-slate-900">
                          {docMeta.rekapTitle || 'REKAP PENCAPAIAN CABANG OLAHRAGA'}
                        </h1>
                        <h2 className="text-[12px] font-bold uppercase text-slate-800 mt-0.5">
                          {payload.event.shortName}
                        </h2>
                        {cleanSubtitle && (
                          <p className="text-[10px] font-semibold uppercase text-slate-500 mt-1">
                            {cleanSubtitle}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between border-b border-slate-300 pb-2 mb-3 text-[10px] text-slate-600">
                      <span className="font-bold uppercase text-slate-800">
                        {docMeta.rekapTitle || 'REKAP PENCAPAIAN CABANG OLAHRAGA'} — {payload.event.shortName}
                      </span>
                      <span>
                        Halaman {pageIdx + 1} dari {rekapPages.length}
                      </span>
                    </div>
                  )}

                  {/* Tabel Rekap */}
                  {(pageGroups.length > 0 || isLastPage) && (
                    <table className="w-full border-collapse text-[10.5px] text-slate-800">
                      <thead>
                        <tr className="bg-slate-200/80 text-slate-900 font-bold border-y border-slate-300">
                          <th className="py-1.5 px-2.5 text-left w-[22%]">Cabor</th>
                          <th className="py-1.5 px-2.5 text-left w-[38%]">Nomor Pertandingan</th>
                          <th className="py-1.5 px-2 text-center w-[10%]">Emas</th>
                          <th className="py-1.5 px-2 text-center w-[10%]">Perak</th>
                          <th className="py-1.5 px-2 text-center w-[10%]">Perunggu</th>
                          <th className="py-1.5 px-2 text-center w-[10%]">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageGroups.map((group) =>
                          group.rows.map((row, rowIdx) => (
                            <tr
                              key={`${group.cabor}-${row.matchClass}-${rowIdx}`}
                              className={`border-b ${
                                rowIdx === group.rows.length - 1
                                  ? 'border-slate-300'
                                  : 'border-slate-200/70'
                              }`}
                            >
                              {rowIdx === 0 && (
                                <td
                                  rowSpan={group.rows.length}
                                  className="py-1.5 px-2.5 font-bold text-slate-900 align-middle bg-slate-50/60 border-r border-slate-200/70"
                                >
                                  {group.cabor}
                                </td>
                              )}
                              <td className="py-1 px-2.5 text-slate-800">{row.matchClass}</td>
                              <td className="py-1 px-2 text-center">{row.emas > 0 ? row.emas : '-'}</td>
                              <td className="py-1 px-2 text-center">{row.perak > 0 ? row.perak : '-'}</td>
                              <td className="py-1 px-2 text-center">{row.perunggu > 0 ? row.perunggu : '-'}</td>
                              <td className="py-1 px-2 text-center font-semibold">{row.total}</td>
                            </tr>
                          ))
                        )}

                        {/* Grand Total Row (Hanya di halaman terakhir) */}
                        {isLastPage && (
                          <tr className="bg-slate-200/80 font-bold text-slate-900 border-y border-slate-400">
                            <td colSpan={2} className="py-1.5 px-2.5 uppercase">
                              TOTAL {rekap.totals.totalCabors} CABOR
                            </td>
                            <td className="py-1.5 px-2 text-center">{rekap.totals.emas}</td>
                            <td className="py-1.5 px-2 text-center">{rekap.totals.perak}</td>
                            <td className="py-1.5 px-2 text-center">{rekap.totals.perunggu}</td>
                            <td className="py-1.5 px-2 text-center">{rekap.totals.total}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* Footnote & Tanda Tangan hanya di halaman terakhir */}
                  {isLastPage && (
                    <>
                      {docMeta.rekapFootnote && (
                        <p className="text-[9.5px] text-slate-600 mt-2">
                          {docMeta.rekapFootnote}
                        </p>
                      )}

                      <DocumentSignatureBlock
                        signerLeft={signerLeft}
                        signerRight={signerRight}
                      />
                    </>
                  )}
                </div>

                {rekapPages.length > 1 && (
                  <div className="text-right text-[9px] text-slate-400 pt-2">
                    Halaman {pageIdx + 1} / {rekapPages.length}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}

      {/* ===================================================================== */}
      {/* DOKUMEN 2 & 3: LAPORAN PENCAPAIAN PER CABOR (DETAIL ATLET)            */}
      {/* ===================================================================== */}
      {(docType === 'laporan' || docType === 'laporan-all') &&
        caborsToRender.map((caborItem, cIdx) => {
          const detail = computeCaborDetail(caborItem);
          const isLastPage = cIdx === caborsToRender.length - 1;

          return (
            <React.Fragment key={`${detail.cabor}-${cIdx}`}>
              {caborsToRender.length > 1 && (
                <div className="print:hidden text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Halaman {cIdx + 1} dari {caborsToRender.length} — {detail.cabor}
                </div>
              )}
              <div
                className={`prestasi-paper bg-white text-slate-900 shadow-xl print:shadow-none mx-auto flex flex-col justify-between ${
                  !isLastPage ? 'prestasi-page-break' : ''
                }`}
                style={{
                  width: `${paperWidthMm}mm`,
                  minHeight: `${paperMinHeightMm}mm`,
                  padding: '14mm 15mm',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                }}
              >
              <div>
                <DocumentKopHeader kop={kop} />

                {/* Judul Dokumen */}
                <div className="text-center mb-4">
                  <h1 className="text-[14px] font-extrabold uppercase tracking-wide text-slate-900">
                    {docMeta.laporanTitle || 'LAPORAN PENCAPAIAN CABANG OLAHRAGA'}
                  </h1>
                  <h2 className="text-[12px] font-bold uppercase text-slate-800 mt-0.5">
                    {payload.event.shortName}
                  </h2>
                  {cleanSubtitle && (
                    <p className="text-[10px] font-semibold uppercase text-slate-500 mt-1">
                      {cleanSubtitle}
                    </p>
                  )}
                </div>

                {/* Bar Info Cabor */}
                <div className="flex items-center justify-between text-[11px] mb-2 pb-1 border-b border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800">Cabang olahraga: </span>
                    <span className="font-extrabold text-slate-900">{detail.cabor}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-600 font-medium">
                    {detail.athleteCount} atlet | {detail.entryCount} nomor keikutsertaan
                  </div>
                </div>

                {/* Tabel Atlet */}
                <table className="w-full border-collapse text-[11px] text-slate-800 border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300">
                      <th className="py-2 px-2.5 text-center w-[8%] border-r border-slate-200">No.</th>
                      <th className="py-2 px-3 text-left w-[27%] border-r border-slate-200">Nama atlet</th>
                      <th className="py-2 px-3 text-left w-[45%] border-r border-slate-200">Nomor pertandingan</th>
                      <th className="py-2 px-3 text-center w-[20%]">Medali</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.athletes.map((athlete) =>
                      athlete.entries.map((entry, eIdx) => {
                        const medalColor =
                          entry.medal === 'Emas'
                            ? 'text-amber-700 font-bold'
                            : entry.medal === 'Perak'
                            ? 'text-slate-500 font-bold'
                            : entry.medal === 'Perunggu'
                            ? 'text-amber-800 font-bold'
                            : 'text-slate-400';

                        return (
                          <tr
                            key={`${athlete.no}-${eIdx}`}
                            className={`border-b ${
                              eIdx === athlete.entries.length - 1
                                ? 'border-slate-300'
                                : 'border-slate-200/60'
                            }`}
                          >
                            {eIdx === 0 && (
                              <td
                                rowSpan={athlete.entries.length}
                                className="py-2 px-2.5 text-center align-middle border-r border-slate-200 text-slate-700"
                              >
                                {athlete.no}
                              </td>
                            )}
                            {eIdx === 0 && (
                              <td
                                rowSpan={athlete.entries.length}
                                className="py-2 px-3 font-bold text-slate-900 align-middle border-r border-slate-200"
                              >
                                {athlete.name}
                              </td>
                            )}
                            <td className="py-1.5 px-3 border-r border-slate-200">{entry.matchClass}</td>
                            <td className={`py-1.5 px-3 text-center ${medalColor}`}>
                              {entry.medal === 'Partisipasi' ? '-' : entry.medal}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>

                {/* Rekap Medali Cards */}
                <div className="mt-5">
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-900 mb-2">
                    REKAP MEDALI
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="bg-slate-100 rounded-md px-3 py-2 flex items-end justify-between border border-slate-200/80">
                      <span className="text-[10px] font-medium text-slate-600 self-start">Emas</span>
                      <span className="text-[15px] font-extrabold text-slate-900 leading-none">
                        {detail.emas}
                      </span>
                    </div>
                    <div className="bg-slate-100 rounded-md px-3 py-2 flex items-end justify-between border border-slate-200/80">
                      <span className="text-[10px] font-medium text-slate-600 self-start">Perak</span>
                      <span className="text-[15px] font-extrabold text-slate-900 leading-none">
                        {detail.perak}
                      </span>
                    </div>
                    <div className="bg-slate-100 rounded-md px-3 py-2 flex items-end justify-between border border-slate-200/80">
                      <span className="text-[10px] font-medium text-slate-600 self-start">Perunggu</span>
                      <span className="text-[15px] font-extrabold text-slate-900 leading-none">
                        {detail.perunggu}
                      </span>
                    </div>
                    <div className="bg-slate-100 rounded-md px-3 py-2 flex items-end justify-between border border-slate-200/80">
                      <span className="text-[10px] font-medium text-slate-600 self-start">Total</span>
                      <span className="text-[15px] font-extrabold text-slate-900 leading-none">
                        {detail.totalMedals}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footnote */}
                {docMeta.laporanFootnote && (
                  <p className="text-[9.5px] text-slate-600 mt-2">
                    {docMeta.laporanFootnote}
                  </p>
                )}

                <DocumentSignatureBlock
                  signerLeft={signerLeft}
                  signerRight={signerRight}
                  dateText={docMeta.dateText || `Kepahiang, ............. ${payload.event.year}`}
                  showMengetahui
                />
              </div>
            </div>
            </React.Fragment>
          );
        })}
    </div>
  );
}
