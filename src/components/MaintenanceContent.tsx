'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Wrench, ShieldAlert, ArrowLeft, Clock, MessageSquare, RefreshCw, AlertTriangle, Hammer, CheckCircle2 } from 'lucide-react';
import { KoniLogo } from '@/components/KoniLogo';
import { useData } from '@/context/DataContext';

export function MaintenanceContent() {
  const { siteSettings, currentUser } = useData();

  const maintenance = siteSettings?.maintenanceConfig || {
    globalEnabled: true,
    modules: {},
    title: 'Mode Pemeliharaan Sistem',
    description: 'Kami sedang melakukan pemeliharaan & perawatan sistem rutin untuk meningkatkan kualitas layanan portal KONI Kabupaten Kepahiang. Terima kasih atas kesabaran Anda.',
    estimatedTime: 'Estimasi Selesai: 1 - 2 Jam',
    allowAdminBypass: true,
  };

  const adminWa = (siteSettings?.adminWhatsapp || '6281234567890').replace(/[^0-9]/g, '');
  const waUrl = `https://wa.me/${adminWa}?text=Halo%20Admin%20KONI%20Kepahiang,%20saya%20ingin%20menanyakan%20status%20pemeliharaan%20sistem.`;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F17] text-gray-800 dark:text-gray-100 flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden z-50 transition-colors duration-200">
      {/* Light Background Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-100/60 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-100/60 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-xl w-full mx-auto flex items-center justify-center relative z-10">
        <KoniLogo size="md" />
      </div>

      {/* Main Content Box (Clean White Card) */}
      <div className="max-w-xl w-full mx-auto bg-white rounded-3xl border border-gray-200/80 p-8 sm:p-10 text-center shadow-xl relative z-10 my-8">
        
        {/* Animated Wrench Icon in Orange/Amber Light Circle */}
        <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-orange-100 rounded-3xl animate-pulse" />
          <div className="w-full h-full bg-orange-50 border border-orange-200 rounded-3xl flex items-center justify-center relative shadow-sm">
            <Wrench size={42} className="text-[#F26522] animate-bounce" />
            <Hammer size={24} className="text-amber-500 absolute -top-2 -right-2 transform rotate-45" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 mb-3">
          {maintenance.title || 'Mode Pemeliharaan Sistem'}
        </h1>
        
        <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-6 font-normal">
          {maintenance.description || 'Kami sedang melakukan pemeliharaan & perawatan sistem rutin untuk meningkatkan kualitas layanan portal KONI Kabupaten Kepahiang.'}
        </p>

        {/* Status / Estimation Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-200 text-[#F26522] text-xs sm:text-sm font-semibold mb-8 shadow-xs">
          <Clock size={16} className="text-[#F26522]" />
          <span>{maintenance.estimatedTime || 'Estimasi Selesai: 1 - 2 Jam'}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <button
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
          >
            <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
            <span>Coba Muat Ulang</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageSquare size={16} className="text-emerald-500" />
            <span>Hubungi Admin</span>
          </a>
        </div>

        {/* Admin Bypass Info */}
        {maintenance.allowAdminBypass && (
          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-600">
            <ShieldAlert size={14} className="text-amber-500" />
            <span>Pengurus / Admin? <Link href="/login" className="text-[#F26522] font-semibold hover:underline">Masuk di sini</Link></span>
          </div>
        )}
      </div>

      {/* Footer Note */}
      <div className="text-center text-xs text-gray-600 font-medium relative z-10">
        &copy; {new Date().getFullYear()} Komite Olahraga Nasional Indonesia (KONI) Kabupaten Kepahiang.
      </div>
    </div>
  );
}

export default MaintenanceContent;

