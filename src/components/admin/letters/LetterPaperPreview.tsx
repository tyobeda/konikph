'use client';

import React, { useState, useEffect, useRef } from 'react';
import { formatIndonesianDate, KopSnapshot, SignerItem } from '@/lib/letters';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Edit3,
  RotateCw,
  RotateCcw,
} from 'lucide-react';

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
  // Live Edit Props
  isEditable?: boolean;
  onUpdateField?: (field: string, value: any) => void;
  onUpdateSigner?: (index: number, updatedSigner: Partial<SignerItem>) => void;
  onUpdateKop?: (updatedKop: Partial<KopSnapshot>) => void;
}

// ============================================================================
// CANVA-STYLE TRANSFORM WIDGET (Live Drag Posisi, Tarik Ukuran, & Titik Putar)
// Full Mouse & Touch support for Desktop, Tablet & Mobile Phones
// ============================================================================
interface CanvaTransformWidgetProps {
  id: string;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
  rotate?: number;
  zoom: number;
  isLiveEdit: boolean;
  className?: string;
  onChange: (updates: { scale?: number; offsetX?: number; offsetY?: number; rotate?: number }) => void;
  onReset?: () => void;
  children: React.ReactNode;
}

function CanvaTransformWidget({
  id,
  label,
  isSelected,
  onSelect,
  scale = 1.0,
  offsetX = 0,
  offsetY = 0,
  rotate = 0,
  zoom,
  isLiveEdit,
  className = '',
  onChange,
  onReset,
  children,
}: CanvaTransformWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // 1A. Mouse Move Handler
  const handleMouseDownMove = (e: React.MouseEvent) => {
    if (!isLiveEdit) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = offsetX;
    const initialY = offsetY;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startX) / zoom;
      const dy = (moveEvent.clientY - startY) / zoom;
      onChange({
        offsetX: Math.round(initialX + dx),
        offsetY: Math.round(initialY + dy),
      });
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // 1B. Touch Move Handler (Mobile)
  const handleTouchStartMove = (e: React.TouchEvent) => {
    if (!isLiveEdit) return;
    if (e.touches.length !== 1) return;
    e.stopPropagation();
    onSelect();

    const touch = e.touches[0];
    const startX = touch.clientX;
    const startY = touch.clientY;
    const initialX = offsetX;
    const initialY = offsetY;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length !== 1) return;
      if (moveEvent.cancelable) moveEvent.preventDefault();
      const t = moveEvent.touches[0];
      const dx = (t.clientX - startX) / zoom;
      const dy = (t.clientY - startY) / zoom;
      onChange({
        offsetX: Math.round(initialX + dx),
        offsetY: Math.round(initialY + dy),
      });
    };

    const handleTouchEnd = () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
  };

  // 2A. Corner Resize (Live Tarik Ukuran) Mouse Handler
  const handleMouseDownResize = (e: React.MouseEvent) => {
    if (!isLiveEdit) return;
    e.stopPropagation();
    e.preventDefault();

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const initialDist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
    const initialScale = scale;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const currentDist = Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY);
      if (initialDist <= 5) return;
      const ratio = currentDist / initialDist;
      const newScale = Math.max(0.3, Math.min(3.0, Number((initialScale * ratio).toFixed(2))));
      onChange({ scale: newScale });
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // 2B. Corner Resize (Live Tarik Ukuran) Touch Handler (Mobile)
  const handleTouchStartResize = (e: React.TouchEvent) => {
    if (!isLiveEdit) return;
    if (e.touches.length !== 1) return;
    e.stopPropagation();

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const touch = e.touches[0];
    const initialDist = Math.hypot(touch.clientX - centerX, touch.clientY - centerY);
    const initialScale = scale;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length !== 1) return;
      if (moveEvent.cancelable) moveEvent.preventDefault();
      const t = moveEvent.touches[0];
      const currentDist = Math.hypot(t.clientX - centerX, t.clientY - centerY);
      if (initialDist <= 5) return;
      const ratio = currentDist / initialDist;
      const newScale = Math.max(0.3, Math.min(3.0, Number((initialScale * ratio).toFixed(2))));
      onChange({ scale: newScale });
    };

    const handleTouchEnd = () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
  };

  // 3A. Rotation Pin (Titik Putar Canva) Mouse Handler
  const handleMouseDownRotate = (e: React.MouseEvent) => {
    if (!isLiveEdit) return;
    e.stopPropagation();
    e.preventDefault();

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const initialMouseAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    const initialRotation = rotate;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const currentMouseAngle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX) * (180 / Math.PI);
      const delta = currentMouseAngle - initialMouseAngle;

      let newRot = Math.round(initialRotation + delta);
      while (newRot > 180) newRot -= 360;
      while (newRot < -180) newRot += 360;

      if (moveEvent.shiftKey) {
        newRot = Math.round(newRot / 15) * 15;
      }

      onChange({ rotate: newRot });
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // 3B. Rotation Pin (Titik Putar Canva) Touch Handler (Mobile)
  const handleTouchStartRotate = (e: React.TouchEvent) => {
    if (!isLiveEdit) return;
    if (e.touches.length !== 1) return;
    e.stopPropagation();

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const touch = e.touches[0];

    const initialMouseAngle = Math.atan2(touch.clientY - centerY, touch.clientX - centerX) * (180 / Math.PI);
    const initialRotation = rotate;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length !== 1) return;
      if (moveEvent.cancelable) moveEvent.preventDefault();
      const t = moveEvent.touches[0];
      const currentMouseAngle = Math.atan2(t.clientY - centerY, t.clientX - centerX) * (180 / Math.PI);
      const delta = currentMouseAngle - initialMouseAngle;

      let newRot = Math.round(initialRotation + delta);
      while (newRot > 180) newRot -= 360;
      while (newRot < -180) newRot += 360;

      onChange({ rotate: newRot });
    };

    const handleTouchEnd = () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
  };

  const transformStyle = `translate(${offsetX}px, ${offsetY}px) rotate(${rotate}deg) scale(${scale})`;

  return (
    <div
      ref={containerRef}
      style={{
        transform: transformStyle,
        transformOrigin: 'center center',
      }}
      className={`canva-widget-root select-none ${className} ${
        isLiveEdit ? 'cursor-grab active:cursor-grabbing touch-none' : ''
      }`}
      onMouseDown={handleMouseDownMove}
      onTouchStart={handleTouchStartMove}
      onClick={(e) => {
        if (isLiveEdit) {
          e.stopPropagation();
          onSelect();
        }
      }}
    >
      {/* The actual graphic (Logo, TTD, Cap) */}
      <div className="canva-widget-content relative flex items-center justify-center pointer-events-none">
        {children}
      </div>

      {/* Canva-Style Bounding Box & Handles (Only when Selected & Live Edit is Active) */}
      {isLiveEdit && isSelected && (
        <div className="no-print absolute inset-0 pointer-events-none">
          {/* Blue Bounding Box Outline */}
          <div className="absolute inset-0 border-2 border-blue-500 rounded-xs shadow-xs" />

          {/* 4 Corner Handles with enlarged touch targets for fingers */}
          {/* Top-Left */}
          <div
            onMouseDown={handleMouseDownResize}
            onTouchStart={handleTouchStartResize}
            className="absolute -top-3 -left-3 w-6 h-6 flex items-center justify-center cursor-nwse-resize pointer-events-auto touch-none"
            title="Tarik untuk mengubah ukuran"
          >
            <div className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow-sm hover:scale-125 transition-transform" />
          </div>

          {/* Top-Right */}
          <div
            onMouseDown={handleMouseDownResize}
            onTouchStart={handleTouchStartResize}
            className="absolute -top-3 -right-3 w-6 h-6 flex items-center justify-center cursor-nesw-resize pointer-events-auto touch-none"
            title="Tarik untuk mengubah ukuran"
          >
            <div className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow-sm hover:scale-125 transition-transform" />
          </div>

          {/* Bottom-Right */}
          <div
            onMouseDown={handleMouseDownResize}
            onTouchStart={handleTouchStartResize}
            className="absolute -bottom-3 -right-3 w-6 h-6 flex items-center justify-center cursor-nwse-resize pointer-events-auto touch-none"
            title="Tarik untuk mengubah ukuran"
          >
            <div className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow-sm hover:scale-125 transition-transform" />
          </div>

          {/* Bottom-Left */}
          <div
            onMouseDown={handleMouseDownResize}
            onTouchStart={handleTouchStartResize}
            className="absolute -bottom-3 -left-3 w-6 h-6 flex items-center justify-center cursor-nesw-resize pointer-events-auto touch-none"
            title="Tarik untuk mengubah ukuran"
          >
            <div className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow-sm hover:scale-125 transition-transform" />
          </div>

          {/* Canva Titik Putar (Stem Line + Enlarged Touch Target Circular Pin at Bottom) */}
          <div className="absolute left-1/2 -bottom-5 w-[1.5px] h-5 bg-blue-500 -translate-x-1/2 pointer-events-none" />
          <div
            onMouseDown={handleMouseDownRotate}
            onTouchStart={handleTouchStartRotate}
            className="absolute left-1/2 -bottom-11 -translate-x-1/2 w-8 h-8 flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto z-40 touch-none"
            title="Tahan & putar melingkar untuk merotasi objek (Tahan Shift untuk snap 15°)"
          >
            <div className="w-6 h-6 bg-white border-2 border-blue-600 rounded-full shadow-md flex items-center justify-center hover:scale-115 hover:bg-blue-50 transition-transform">
              <RotateCw size={12} className="text-blue-600 pointer-events-none" />
            </div>
          </div>

          {/* Canva Tooltip Badge (Scale & Angle Info + Reset) */}
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[10px] font-mono px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap pointer-events-auto z-40 border border-slate-700">
            <span className="font-medium text-slate-300">{label}:</span>
            <span className="font-bold text-blue-400">{Math.round(scale * 100)}%</span>
            <span>•</span>
            <span className="font-bold text-emerald-400">{rotate}°</span>
            {onReset && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReset();
                }}
                className="ml-1 text-slate-400 hover:text-white p-0.5 hover:bg-slate-800 rounded transition"
                title="Reset ukuran dan rotasi awal"
              >
                <RotateCcw size={10} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Subtle Hover Dotted Border when not selected */}
      {isLiveEdit && !isSelected && (
        <div className="no-print absolute inset-0 border border-transparent hover:border-blue-400 hover:border-dashed rounded-xs transition-colors pointer-events-none" />
      )}
    </div>
  );
}

// ============================================================================
// INLINE EDITABLE TEXT COMPONENT
// ============================================================================
function InlineEditableText({
  value,
  onChange,
  isEditable,
  className = '',
  multiline = false,
  placeholder = '',
  tag: Tag = 'span',
}: {
  value: string;
  onChange?: (val: string) => void;
  isEditable: boolean;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  tag?: any;
}) {
  const ref = useRef<HTMLElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (ref.current && !isFocused) {
      if (ref.current.innerText !== (value || '')) {
        ref.current.innerText = value || '';
      }
    }
  }, [value, isFocused]);

  if (!isEditable) {
    if (!value) return null;
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onFocus={() => setIsFocused(true)}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        setIsFocused(false);
        const text = e.currentTarget.innerText;
        onChange?.(text);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={`${className} outline-none transition-all ${
        isFocused
          ? 'ring-2 ring-blue-500/60 bg-blue-50/50 rounded px-1'
          : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-blue-400 hover:bg-blue-50/20 rounded cursor-text'
      }`}
      title="Klik untuk langsung edit teks"
    >
      {value || placeholder}
    </Tag>
  );
}

// ============================================================================
// MAIN COMPONENT: LETTER PAPER PREVIEW
// ============================================================================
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
  isEditable = true,
  onUpdateField,
  onUpdateSigner,
  onUpdateKop,
}: LetterPaperPreviewProps) {
  const formattedDate = formatIndonesianDate(letterDate);

  // Pixel base dimensions at 96 DPI
  // A4: 210mm x 297mm ≈ 794px x 1123px
  // F4: 215mm x 330mm ≈ 813px x 1248px
  const paperWidthPx = paperSize === 'F4' ? 813 : 794;
  const paperHeightPx = paperSize === 'F4' ? 1248 : 1123;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState<number>(0.75);
  const [isAutoFit, setIsAutoFit] = useState<boolean>(true);
  const [isLiveEdit, setIsLiveEdit] = useState<boolean>(isEditable);

  // Selected Canva Widget Id
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);

  // Auto-fit calculation (responsive on desktop & mobile)
  useEffect(() => {
    if (!isAutoFit) return;

    const calculateAutoFit = () => {
      if (wrapperRef.current) {
        // Less margin on mobile so the paper fits completely across screen
        const paddingX = window.innerWidth < 640 ? 12 : 36;
        const availableWidth = wrapperRef.current.clientWidth - paddingX;
        if (availableWidth > 120) {
          // Allow lower minimum zoom clamp (0.2) so it NEVER gets cut off horizontally on phones
          const calculated = Math.min(1, Math.max(0.2, Number((availableWidth / paperWidthPx).toFixed(2))));
          setZoom(calculated);
        }
      }
    };

    calculateAutoFit();
    window.addEventListener('resize', calculateAutoFit);
    return () => window.removeEventListener('resize', calculateAutoFit);
  }, [paperSize, isAutoFit, paperWidthPx]);

  // ============================================================================
  // PINCH-TO-ZOOM GESTURE HANDLER (2 Fingers on Mobile / Tablet)
  // ============================================================================
  const pinchStateRef = useRef<{
    initialDist: number;
    initialZoom: number;
    isPinching: boolean;
  }>({
    initialDist: 0,
    initialZoom: 0.75,
    isPinching: false,
  });

  const handleTouchStartPinch = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      pinchStateRef.current = {
        initialDist: dist,
        initialZoom: zoom,
        isPinching: true,
      };
      setIsAutoFit(false);
    }
  };

  const handleTouchMovePinch = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStateRef.current.isPinching) {
      if (e.cancelable) e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const { initialDist, initialZoom } = pinchStateRef.current;
      if (initialDist > 10) {
        const factor = dist / initialDist;
        const newZoom = Math.min(2.5, Math.max(0.2, Number((initialZoom * factor).toFixed(2))));
        setZoom(newZoom);
      }
    }
  };

  const handleTouchEndPinch = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStateRef.current.isPinching = false;
    }
  };

  // Click outside to deselect any Canva widget
  const handlePaperClick = () => {
    if (selectedWidgetId) {
      setSelectedWidgetId(null);
    }
  };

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

  // Group signers by column while preserving their original index in signers array
  const indexedSigners = signers.map((s, idx) => ({ ...s, originalIndex: idx }));
  const leftSigners = indexedSigners.filter((s) => s.column === 'left');
  const centerSigners = indexedSigners.filter((s) => s.column === 'center');
  const rightSigners = indexedSigners.filter((s) => s.column === 'right');

  const renderSignerColumn = (
    columnSigners: (SignerItem & { originalIndex: number })[],
    defaultAlign: 'left' | 'center' | 'right'
  ) => {
    if (columnSigners.length === 0) {
      return <div className="min-h-[140px]" />;
    }

    return (
      <div className="flex flex-col gap-6">
        {columnSigners.map((signer) => {
          const sIdx = signer.originalIndex;
          const sigWidgetId = `signer-${sIdx}-sig`;
          const stampWidgetId = `signer-${sIdx}-stamp`;

          return (
            <div key={sIdx} className="flex flex-col items-center text-center relative">
              {/* Jabatan */}
              <div className="min-h-[36px] flex items-center justify-center">
                <InlineEditableText
                  value={signer.position}
                  onChange={(val) => onUpdateSigner?.(sIdx, { position: val })}
                  isEditable={isLiveEdit}
                  className="font-semibold text-[13px] leading-tight text-slate-900"
                />
              </div>

              {/* Signature & Stamp container */}
              <div className="relative w-44 h-24 my-1 flex items-center justify-center">
                {/* Signature Image (with Canva Transform Widget) */}
                {signer.signatureUrl ? (
                  <CanvaTransformWidget
                    id={sigWidgetId}
                    label="TTD"
                    isSelected={selectedWidgetId === sigWidgetId}
                    onSelect={() => setSelectedWidgetId(sigWidgetId)}
                    scale={signer.sigScale || 1.0}
                    offsetX={signer.sigOffsetX || 0}
                    offsetY={signer.sigOffsetY || 0}
                    rotate={signer.sigRotate || 0}
                    zoom={zoom}
                    isLiveEdit={isLiveEdit}
                    className="relative z-10"
                    onChange={(updates) => {
                      onUpdateSigner?.(sIdx, {
                        ...(updates.scale !== undefined && { sigScale: updates.scale }),
                        ...(updates.offsetX !== undefined && { sigOffsetX: updates.offsetX }),
                        ...(updates.offsetY !== undefined && { sigOffsetY: updates.offsetY }),
                        ...(updates.rotate !== undefined && { sigRotate: updates.rotate }),
                      });
                    }}
                    onReset={() => {
                      onUpdateSigner?.(sIdx, {
                        sigScale: 1.0,
                        sigOffsetX: 0,
                        sigOffsetY: 0,
                        sigRotate: 0,
                      });
                    }}
                  >
                    <img
                      src={signer.signatureUrl}
                      alt={`TTD ${signer.name}`}
                      draggable={false}
                      className="max-h-20 max-w-[150px] object-contain pointer-events-none select-none"
                    />
                  </CanvaTransformWidget>
                ) : (
                  <div className="signature-placeholder h-16 w-full flex items-center justify-center text-[11px] text-slate-300 italic border border-dashed border-slate-200 rounded select-none">
                    [Tanda Tangan]
                  </div>
                )}

                {/* Stamp / Cap Image (with Canva Transform Widget) */}
                {signer.stampUrl && (
                  <CanvaTransformWidget
                    id={stampWidgetId}
                    label="Cap"
                    isSelected={selectedWidgetId === stampWidgetId}
                    onSelect={() => setSelectedWidgetId(stampWidgetId)}
                    scale={signer.stampScale || 1.0}
                    offsetX={signer.stampOffsetX || 0}
                    offsetY={signer.stampOffsetY || 0}
                    rotate={signer.stampRotate ?? -12}
                    zoom={zoom}
                    isLiveEdit={isLiveEdit}
                    className="absolute left-2 top-0 z-20"
                    onChange={(updates) => {
                      onUpdateSigner?.(sIdx, {
                        ...(updates.scale !== undefined && { stampScale: updates.scale }),
                        ...(updates.offsetX !== undefined && { stampOffsetX: updates.offsetX }),
                        ...(updates.offsetY !== undefined && { stampOffsetY: updates.offsetY }),
                        ...(updates.rotate !== undefined && { stampRotate: updates.rotate }),
                      });
                    }}
                    onReset={() => {
                      onUpdateSigner?.(sIdx, {
                        stampScale: 1.0,
                        stampOffsetX: 0,
                        stampOffsetY: 0,
                        stampRotate: -12,
                      });
                    }}
                  >
                    <img
                      src={signer.stampUrl}
                      alt={`Cap ${signer.name}`}
                      draggable={false}
                      className="w-24 h-24 object-contain mix-blend-multiply opacity-90 pointer-events-none select-none"
                    />
                  </CanvaTransformWidget>
                )}
              </div>

              {/* Nama Pejabat */}
              <InlineEditableText
                value={signer.name}
                placeholder="(Nama Pejabat)"
                onChange={(val) => onUpdateSigner?.(sIdx, { name: val })}
                isEditable={isLiveEdit}
                className="font-bold underline text-[13px] text-slate-900 leading-tight"
              />

              {/* NIP / Register (Kosongkan jika tidak ada) */}
              {(signer.identifier || isLiveEdit) && (
                <InlineEditableText
                  value={signer.identifier || ''}
                  placeholder="NIP / No. Register (Opsional)"
                  onChange={(val) => onUpdateSigner?.(sIdx, { identifier: val })}
                  isEditable={isLiveEdit}
                  className="text-[11px] text-slate-700 leading-tight mt-0.5"
                />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      ref={wrapperRef}
      onClick={handlePaperClick}
      className="letter-preview-wrapper flex flex-col items-center w-full bg-slate-200/80 dark:bg-slate-950/80 rounded-2xl p-2 sm:p-4 border border-slate-300/60 dark:border-slate-800"
    >
      {/* Dynamic Print Stylesheet for exact paper dimensions */}
      <style
        dangerouslySetInnerHTML={{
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
          .letter-canvas-viewport,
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
      `,
        }}
      />

      {/* ZOOM & CONTROLS TOOLBAR */}
      <div className="letter-zoom-bar no-print w-full flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-300/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          {/* Live Edit Mode Switch */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsLiveEdit(!isLiveEdit);
              if (isLiveEdit) setSelectedWidgetId(null);
            }}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs ${
              isLiveEdit
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 ring-2 ring-amber-300 dark:ring-amber-800'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300'
            }`}
            title="Klik untuk menyalakan/mematikan Live Edit langsung di kertas"
          >
            <Edit3 size={13} />
            <span>Live Edit: {isLiveEdit ? 'AKTIF' : 'NONAKTIF'}</span>
          </button>

          <div className="flex items-center gap-1.5 font-medium ml-1">
            <span className="hidden sm:inline">Skala:</span>
            <span className="font-bold text-slate-900 dark:text-white px-2 py-0.5 bg-white dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700 shadow-2xs">
              {Math.round(zoom * 100)}%
            </span>
            {isAutoFit && (
              <span className="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-bold">
                Pas Layar
              </span>
            )}
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsAutoFit(false);
              setZoom((prev) => Math.max(0.2, Number((prev - 0.05).toFixed(2))));
            }}
            className="p-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-300 dark:border-slate-700 transition"
            title="Perkecil (-5%)"
          >
            <ZoomOut size={13} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsAutoFit(false);
              setZoom(0.5);
            }}
            className={`px-2 py-1 rounded-lg border text-xs font-semibold transition ${
              !isAutoFit && zoom === 0.5
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            50%
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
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
            onClick={(e) => {
              e.stopPropagation();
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
            onClick={(e) => {
              e.stopPropagation();
              setIsAutoFit(false);
              setZoom((prev) => Math.min(2.0, Number((prev + 0.05).toFixed(2))));
            }}
            className="p-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-300 dark:border-slate-700 transition"
            title="Perbesar (+5%)"
          >
            <ZoomIn size={13} />
          </button>
        </div>
      </div>

      {/* MOBILE TOUCH GESTURE HINT */}
      <div className="no-print w-full flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2 px-1">
        <span className="sm:hidden font-medium">
          <strong>Tips:</strong> Cubit layar (pinch) untuk zoom &middot; Usap untuk geser canvas
        </span>
        <span className="hidden sm:inline font-medium">
          <strong>Tips:</strong> Klik teks untuk edit &middot; Klik Logo / TTD / Cap untuk titik putar & live tarik
        </span>
      </div>

      {/* SCROLLABLE & TOUCH-PANNABLE VIEWPORT CONTAINER */}
      <div
        ref={viewportRef}
        onTouchStart={handleTouchStartPinch}
        onTouchMove={handleTouchMovePinch}
        onTouchEnd={handleTouchEndPinch}
        className="letter-canvas-viewport w-full overflow-x-auto overflow-y-auto max-h-[75vh] sm:max-h-[85vh] py-2 flex items-start justify-center relative touch-pan-x touch-pan-y"
        style={{
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* SIZING WRAPPER (Preserves exact scaled bounding box without clipping) */}
        <div
          className="letter-preview-scale-wrapper relative shrink-0 transition-all duration-150"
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
              {/* Logo Kiri (with Canva Transform Widget) */}
              <div className="w-24 flex items-center justify-center shrink-0">
                {activeKop.logoLeft ? (
                  <CanvaTransformWidget
                    id="kop-logo-left"
                    label="Logo Kiri"
                    isSelected={selectedWidgetId === 'kop-logo-left'}
                    onSelect={() => setSelectedWidgetId('kop-logo-left')}
                    scale={activeKop.logoLeftScale || 1.0}
                    offsetX={activeKop.logoLeftOffsetX || 0}
                    offsetY={activeKop.logoLeftOffsetY || 0}
                    rotate={activeKop.logoLeftRotate || 0}
                    zoom={zoom}
                    isLiveEdit={isLiveEdit}
                    onChange={(updates) => {
                      onUpdateKop?.({
                        ...(updates.scale !== undefined && { logoLeftScale: updates.scale }),
                        ...(updates.offsetX !== undefined && { logoLeftOffsetX: updates.offsetX }),
                        ...(updates.offsetY !== undefined && { logoLeftOffsetY: updates.offsetY }),
                        ...(updates.rotate !== undefined && { logoLeftRotate: updates.rotate }),
                      });
                    }}
                    onReset={() => {
                      onUpdateKop?.({
                        logoLeftScale: 1.0,
                        logoLeftOffsetX: 0,
                        logoLeftOffsetY: 0,
                        logoLeftRotate: 0,
                      });
                    }}
                  >
                    <img
                      src={activeKop.logoLeft}
                      alt="Logo Kiri"
                      draggable={false}
                      className="h-20 w-auto max-w-[90px] object-contain pointer-events-none select-none"
                    />
                  </CanvaTransformWidget>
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
                <p className="text-[10.5px] leading-tight text-slate-700 font-sans mt-1">{activeKop.address}</p>
                {activeKop.contact && (
                  <p className="text-[10px] leading-tight text-slate-600 font-sans mt-0.5">{activeKop.contact}</p>
                )}
              </div>

              {/* Logo Kanan (with Canva Transform Widget) */}
              <div className="w-24 flex items-center justify-center shrink-0">
                {activeKop.logoRight ? (
                  <CanvaTransformWidget
                    id="kop-logo-right"
                    label="Logo Kanan"
                    isSelected={selectedWidgetId === 'kop-logo-right'}
                    onSelect={() => setSelectedWidgetId('kop-logo-right')}
                    scale={activeKop.logoRightScale || 1.0}
                    offsetX={activeKop.logoRightOffsetX || 0}
                    offsetY={activeKop.logoRightOffsetY || 0}
                    rotate={activeKop.logoRightRotate || 0}
                    zoom={zoom}
                    isLiveEdit={isLiveEdit}
                    onChange={(updates) => {
                      onUpdateKop?.({
                        ...(updates.scale !== undefined && { logoRightScale: updates.scale }),
                        ...(updates.offsetX !== undefined && { logoRightOffsetX: updates.offsetX }),
                        ...(updates.offsetY !== undefined && { logoRightOffsetY: updates.offsetY }),
                        ...(updates.rotate !== undefined && { logoRightRotate: updates.rotate }),
                      });
                    }}
                    onReset={() => {
                      onUpdateKop?.({
                        logoRightScale: 1.0,
                        logoRightOffsetX: 0,
                        logoRightOffsetY: 0,
                        logoRightRotate: 0,
                      });
                    }}
                  >
                    <img
                      src={activeKop.logoRight}
                      alt="Logo Kanan"
                      draggable={false}
                      className="h-20 w-auto max-w-[90px] object-contain pointer-events-none select-none"
                    />
                  </CanvaTransformWidget>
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
                    <td>
                      <InlineEditableText
                        value={letterNumber}
                        placeholder=".../.../.../..."
                        onChange={(val) => onUpdateField?.('letterNumber', val)}
                        isEditable={isLiveEdit}
                        className="font-semibold"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-medium">Sifat</td>
                    <td className="text-center">:</td>
                    <td>
                      <InlineEditableText
                        value={nature}
                        placeholder="Biasa"
                        onChange={(val) => onUpdateField?.('nature', val)}
                        isEditable={isLiveEdit}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-medium">Lampiran</td>
                    <td className="text-center">:</td>
                    <td>
                      <InlineEditableText
                        value={attachments}
                        placeholder="-"
                        onChange={(val) => onUpdateField?.('attachments', val)}
                        isEditable={isLiveEdit}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-medium align-top">Hal</td>
                    <td className="text-center align-top">:</td>
                    <td className="align-top">
                      <InlineEditableText
                        value={subject}
                        placeholder="(Perihal Surat)"
                        onChange={(val) => onUpdateField?.('subject', val)}
                        isEditable={isLiveEdit}
                        className="font-bold underline"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Sisi Kanan: Tempat, Tanggal */}
              <div className="text-right text-[13px]">
                <p>
                  <InlineEditableText
                    value={place}
                    placeholder="Kepahiang"
                    onChange={(val) => onUpdateField?.('place', val)}
                    isEditable={isLiveEdit}
                  />
                  , {formattedDate || '... ............... 2026'}
                </p>
              </div>
            </div>

            {/* ========================================================= */}
            {/* PENERIMA SURAT (Kepada Yth.)                               */}
            {/* ========================================================= */}
            <div className="text-[13px] mb-6 leading-relaxed">
              <p>Kepada Yth.</p>
              <InlineEditableText
                value={recipient}
                placeholder="(Nama Penerima / Pejabat / Lembaga)"
                multiline
                onChange={(val) => onUpdateField?.('recipient', val)}
                isEditable={isLiveEdit}
                className="font-semibold whitespace-pre-line pl-4 block"
              />
              <p className="pl-4">di -</p>
              <p className="pl-8 font-medium">Tempat</p>
            </div>

            {/* ========================================================= */}
            {/* ISI SURAT (WYSIWYG CONTENT)                               */}
            {/* ========================================================= */}
            <div
              contentEditable={isLiveEdit}
              suppressContentEditableWarning
              onBlur={(e) => onUpdateField?.('content', e.currentTarget.innerHTML)}
              className={`letter-body-content text-[13px] text-justify leading-relaxed mb-8 min-h-[160px] outline-none transition-all ${
                isLiveEdit
                  ? 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-blue-400 focus:ring-2 focus:ring-blue-500/50 rounded p-1 cursor-text'
                  : ''
              }`}
              title={isLiveEdit ? 'Klik untuk langsung edit paragraf isi surat' : undefined}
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
    </div>
  );
}
