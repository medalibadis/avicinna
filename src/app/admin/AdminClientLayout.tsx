'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useData } from '@/context/DataContext';
import { useLanguage } from '@/context/LanguageContext';
import { AdminShell, Locale } from '@/components/admin/AdminShell';
import { CommandMenu } from '@/components/admin/CommandMenu';
import { Toaster } from 'sonner';
import { ConfirmDialogProvider, useConfirmDialog } from '@/context/ConfirmDialogContext';
import type { AdminSessionPayload } from '@/lib/auth';

function AdminClientLayoutInner({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: AdminSessionPayload | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const { inquiries, clearLocalCache } = useData();
  const [commandOpen, setCommandOpen] = useState(false);
  const { confirm } = useConfirmDialog();

  const pendingInquiriesCount = inquiries.filter(
    (inq) => inq.status === 'new' || inq.status === 'in_review'
  ).length;

  const handleLogout = async () => {
    const isRtl = language === 'ar';
    const ok = await confirm({
      title: isRtl
        ? 'تسجيل الخروج من لوحة التحكم'
        : language === 'fr'
        ? 'Déconnexion'
        : language === 'ru'
        ? 'Выход из панели управления'
        : 'Sign Out of Central Administration',
      message: isRtl
        ? 'هل أنت متأكد من رغبتك في تسجيل الخروج؟ ستحتاج لإدخال بيانات الاعتماد الثلاثية (3FA) مرة أخرى.'
        : language === 'fr'
        ? 'Êtes-vous sûr de vouloir vous déconnecter ?'
        : language === 'ru'
        ? 'Вы уверены, что хотите выйти? Для повторного входа потребуются ваши учётные данные 3FA.'
        : 'Are you sure you want to sign out? You will need your hardened 3FA credentials to log back in.',
      confirmText: isRtl ? 'تسجيل الخروج' : language === 'fr' ? 'Se déconnecter' : language === 'ru' ? 'Выйти' : 'Sign Out',
      cancelText: isRtl ? 'إلغاء' : language === 'fr' ? 'Annuler' : language === 'ru' ? 'Отмена' : 'Cancel',
      variant: 'warning',
      icon: 'logout',
    });

    if (ok) {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/auth/login');
        router.refresh();
      } catch (err) {
        console.error('Logout error:', err);
        window.location.href = '/auth/login';
      }
    }
  };

  return (
    <>
      <AdminShell
        activeRoute={pathname}
        onNavigate={(path) => router.push(path)}
        locale={language as Locale}
        onChangeLocale={(newLoc) => setLanguage(newLoc)}
        onOpenCommandMenu={() => setCommandOpen(true)}
        onClearCache={clearLocalCache}
        onLogout={handleLogout}
        pendingInquiriesCount={pendingInquiriesCount}
        session={session}
      >
        {children}
      </AdminShell>

      {/* Glassmorphic Command Menu (Cmd+K) */}
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />

      {/* Sonner Toast Container for 5s Interactive Undo Toasts */}
      <Toaster
        position={language === 'ar' ? 'bottom-left' : 'bottom-right'}
        richColors
        closeButton
      />
    </>
  );
}

export default function AdminClientLayout({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: AdminSessionPayload | null;
}) {
  return (
    <ConfirmDialogProvider>
      <AdminClientLayoutInner session={session}>{children}</AdminClientLayoutInner>
    </ConfirmDialogProvider>
  );
}

