'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getCurrentUser, logout } from '@/persistence/repositories/auth';
import type { User } from '@/persistence/database';

const PUBLIC_PATHS = ['/', '/login', '/register', '/help'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    getCurrentUser().then(u => {
      setChecked(true);
      if (!u && !PUBLIC_PATHS.includes(pathname)) {
        router.push('/login');
      }
    });
  }, [pathname, router]);

  // MUHIM: children ni har doim render qilamiz — Next.js validatsiya uchun
  return (
    <>
      {children}
      {!checked && !PUBLIC_PATHS.includes(pathname) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 text-sm">
            Tekshirilmoqda...
          </div>
        </div>
      )}
    </>
  );
}

export function AuthHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    getCurrentUser().then(setUser);
  }, [pathname]);

  function handleLogout() {
    logout();
    setUser(null);
    router.push('/');
  }

  const isPublic = PUBLIC_PATHS.includes(pathname);

  return (
    <>
      {user && !isPublic && (
        <nav className="hidden md:flex items-center gap-4 text-sm">
          <a href="/bots" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Botlarim</a>
          <a href="/catalog" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Katalog</a>
          <a href="/orders" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Buyurtmalar</a>
          <a href="/promotions" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Promo</a>
          <a href="/templates" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Shablonlar</a>
          <a href="/analytics" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Analitika</a>
          <a href="/settings" className="hover:text-sky-500" style={{ color: 'var(--text-secondary)' }}>Sozlamalar</a>
        </nav>
      )}
      <div className="flex items-center gap-3">
        {!isPublic && user && (
          <>
            <span className="text-xs hidden md:inline" style={{ color: 'var(--text-secondary)' }}>{user.name}</span>
            <button onClick={handleLogout} className="text-sm hover:text-red-500"
              style={{ color: 'var(--text-secondary)' }}>Chiqish</button>
          </>
        )}
        {isPublic && !user && pathname !== '/register' && (
          <a href="/register" className="bg-sky-500 text-white px-4 py-1.5 rounded-lg text-sm">
            Boshlash
          </a>
        )}
      </div>
    </>
  );
}
