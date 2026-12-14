import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { ThemeToggle } from '@/design-system/ThemeToggle';
import { Dock } from '@/design-system/Dock';
import { AuthGuard, AuthHeader } from '@/design-system/AuthGuard';
import './globals.css';

export const metadata: Metadata = {
  title: 'OrderBot — Visual Chatbot Automation Studio',
  description: 'Buyurtmalarni avtomatlashtiring. Savdoni rivojlantiring.',
  icons: { icon: '/brand/logo-compact.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="min-h-screen flex flex-col">
            <header className="flex items-center justify-between px-6 py-3 border-b"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <a href="/" className="flex items-center gap-2">
                <img src="/brand/logo-compact.svg" alt="OrderBot" className="w-8 h-8" />
                <span className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>OrderBot</span>
              </a>
              <AuthHeader />
              <ThemeToggle />
            </header>
            <div className="flex-1 pb-20 md:pb-0">
              <AuthGuard>{children}</AuthGuard>
            </div>
            <Dock />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
