'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, XCircle, FileText } from 'lucide-react';
import { getAthleteCompleteness, AthleteCompletenessResult } from '@/lib/athlete-completeness';

interface AthleteCompletenessBadgeProps {
  athlete: any;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  align?: 'left' | 'right' | 'center';
}

export function AthleteCompletenessBadge({
  athlete,
  size = 'sm',
  showLabel = true,
  align = 'right',
}: AthleteCompletenessBadgeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; placement: 'top' | 'bottom' } | null>(null);
  
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const result: AthleteCompletenessResult = getAthleteCompleteness(athlete);
  const { score, total, percentage, isComplete, missing, completed, studentItems } = result;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update floating popover position relative to viewport
  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();

    const popoverWidth = Math.min(320, window.innerWidth - 24);
    const estimatedHeight = 360;

    // Determine vertical placement: flip to 'top' if near viewport bottom
    const spaceBelow = window.innerHeight - rect.bottom;
    const placement: 'top' | 'bottom' = spaceBelow < estimatedHeight && rect.top > estimatedHeight ? 'top' : 'bottom';

    let top = placement === 'bottom' ? rect.bottom + 8 : rect.top - 8;
    
    // Determine horizontal position
    let left = rect.left;
    if (align === 'right' || left + popoverWidth > window.innerWidth - 12) {
      left = Math.max(12, rect.right - popoverWidth);
    } else if (align === 'center') {
      left = Math.max(12, rect.left + rect.width / 2 - popoverWidth / 2);
    }

    if (left + popoverWidth > window.innerWidth - 12) {
      left = window.innerWidth - popoverWidth - 12;
    }
    if (left < 12) left = 12;

    setPopoverPos({ top, left, placement });
  };

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    updatePosition();
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 120);
  };

  // Re-calculate on window scroll or resize
  useEffect(() => {
    if (!isHovered) return;
    const handleScrollOrResize = () => {
      updatePosition();
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isHovered]);

  // Color schemes based on score
  let badgeColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
  let dotColor = 'bg-emerald-500';

  if (score < 5) {
    badgeColor = 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    dotColor = 'bg-rose-500';
  } else if (score < 10) {
    badgeColor = 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    dotColor = 'bg-amber-500';
  }

  // Size styling
  const sizeClasses = {
    xs: 'text-[9px] px-1.5 py-0.5 gap-1',
    sm: 'text-[10px] px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  }[size];

  // Popover Portal Content
  const popoverContent = isHovered && mounted && popoverPos && typeof document !== 'undefined' ? createPortal(
    <div
      ref={popoverRef}
      onMouseEnter={() => {
        if (closeTimeoutRef.current) {
          clearTimeout(closeTimeoutRef.current);
          closeTimeoutRef.current = null;
        }
      }}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'fixed',
        left: `${popoverPos.left}px`,
        top: popoverPos.placement === 'bottom' ? `${popoverPos.top}px` : undefined,
        bottom: popoverPos.placement === 'top' ? `${window.innerHeight - popoverPos.top}px` : undefined,
        width: 'min(330px, calc(100vw - 24px))',
        zIndex: 99999,
      }}
      className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-4 text-left animate-in fade-in zoom-in-95 duration-150 pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-100 dark:border-gray-800">
        <div>
          <div className="text-[11px] font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
            <FileText size={13} className="text-[#F26522]" />
            <span>Kelengkapan Berkas Atlet</span>
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">
            {isComplete ? 'Semua 10 item berkas pokok terpenuhi' : `${missing.length} data masih belum diisi`}
          </div>
        </div>

        <div
          className={`px-2 py-0.5 rounded-lg text-xs font-mono font-black border ${badgeColor}`}
        >
          {score}/{total}
        </div>
      </div>

      {/* Mini Progress Bar */}
      <div className="space-y-1 mb-3">
        <div className="flex items-center justify-between text-[10px] font-bold">
          <span className="text-gray-500">Persentase Kelengkapan</span>
          <span className={isComplete ? 'text-emerald-600' : 'text-amber-600'}>
            {percentage}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isComplete
                ? 'bg-emerald-500'
                : score >= 7
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* MISSING ITEMS (BELUM LENGKAP) */}
      {missing.length > 0 && (
        <div className="mb-3 space-y-1.5">
          <div className="flex items-center gap-1 text-[11px] font-black text-rose-600 dark:text-rose-400">
            <XCircle size={12} />
            <span>Belum Lengkap ({missing.length} Item):</span>
          </div>
          <div className="bg-rose-50/70 dark:bg-rose-950/30 rounded-xl p-2.5 border border-rose-200/80 dark:border-rose-900/40 space-y-1.5 max-h-36 overflow-y-auto">
            {missing.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 text-[10px] font-semibold text-rose-700 dark:text-rose-300"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <span>{item.label}</span>
                {item.required && (
                  <span className="text-[9px] text-red-500 font-extrabold">(Wajib)</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPLETED ITEMS (SUDAH LENGKAP) */}
      {completed.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={12} />
            <span>Sudah Lengkap ({completed.length} Item):</span>
          </div>
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl p-2.5 border border-emerald-200/60 dark:border-emerald-900/30 space-y-1.5 max-h-28 overflow-y-auto">
            {completed.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 size={11} className="text-emerald-500 shrink-0" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT EXTRA DOCS NOTE (IF APPLICABLE) */}
      {athlete.isStudent && studentItems && (
        <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-800 text-[10px]">
          <div className="font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
            <span>🎓 Dokumen Pelajar:</span>
          </div>
          <div className="space-y-1 text-gray-500 dark:text-gray-400">
            {studentItems.map((st) => (
              <div key={st.id} className="flex items-center justify-between">
                <span>{st.label}</span>
                <span
                  className={`font-bold ${
                    st.filled ? 'text-emerald-600' : 'text-gray-400'
                  }`}
                >
                  {st.filled ? '✓ Ada' : '- Belum'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  ) : null;

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* BADGE TRIGGER */}
      <div
        className={`inline-flex items-center font-bold rounded-full border shadow-2xs cursor-pointer transition-all select-none ${badgeColor} ${sizeClasses} hover:shadow-sm hover:scale-[1.02]`}
      >
        {isComplete ? (
          <CheckCircle2 size={size === 'xs' ? 10 : 12} className="text-emerald-600 shrink-0" />
        ) : (
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor} animate-pulse`} />
        )}

        <span className="font-mono font-extrabold tracking-tight">
          {score}/{total}
        </span>

        {showLabel && (
          <span className="font-semibold hidden sm:inline">
            {isComplete ? 'Lengkap' : `${missing.length} Belum`}
          </span>
        )}
      </div>

      {/* PORTAL POPOVER (renders directly in body to avoid overflow-hidden / table clipping) */}
      {popoverContent}
    </div>
  );
}
