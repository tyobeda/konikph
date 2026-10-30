'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useData } from '@/context/DataContext';
import MaintenanceContent from '@/components/MaintenanceContent';

export default function MaintenancePage() {
  const router = useRouter();
  const { siteSettings, currentUser, isMounted } = useData();

  React.useEffect(() => {
    if (isMounted) {
      const isAnyMaintenance =
        siteSettings?.maintenanceConfig?.globalEnabled ||
        Object.values(siteSettings?.maintenanceConfig?.modules || {}).some(Boolean);

      const isAdmin = currentUser?.role === 'Super Admin' || currentUser?.role?.includes('DPW');

      if (!isAnyMaintenance || (isAdmin && siteSettings?.maintenanceConfig?.allowAdminBypass)) {
        router.replace('/');
      }
    }
  }, [isMounted, siteSettings, currentUser, router]);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F17] flex items-center justify-center font-sans transition-colors duration-200">
        <div className="animate-pulse flex flex-col items-center gap-3 text-gray-700 dark:text-gray-300">
          <div className="w-8 h-8 rounded-full border-4 border-[#F26522] border-t-transparent animate-spin"></div>
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">Memuat status sistem...</span>
        </div>
      </div>
    );
  }

  return <MaintenanceContent />;
}
