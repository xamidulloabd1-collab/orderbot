'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/bots', label: 'Botlar', icon: '🤖' },
  { href: '/catalog', label: 'Katalog', icon: '📦' },
  { href: '/orders', label: 'Buyurtma', icon: '🧾' },
  { href: '/analytics', label: 'Analitika', icon: '📊' },
  { href: '/settings', label: 'Sozlama', icon: '⚙️' },
];

export function Dock() {
  const pathname = usePathname();
  if (pathname === '/' || pathname === '/login' || pathname === '/register') return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t flex justify-around py-2 z-40"
      style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
      {NAV_ITEMS.map(item => {
        const active = pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href}
            className="flex flex-col items-center text-xs gap-0.5"
            style={{ color: active ? '#229ED9' : 'var(--text-secondary)' }}>
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
