'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { register } from '@/persistence/repositories/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name, email, password });
      router.push('/bots');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--canvas-bg)' }}>
      <div className="w-full max-w-md rounded-2xl border p-8 shadow-lg"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2 mb-6">
          <img src="/brand/logo-compact.svg" alt="OrderBot" className="w-10 h-10" />
          <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>OrderBot</span>
        </div>
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Ro'yxatdan o'tish</h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
          Lokal hisob yarating. Ma'lumotlar brauzeringizda saqlanadi.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              Ismingiz
            </label>
            <input value={name} onChange={e => setName(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
              placeholder="Hamidullo" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              Email
            </label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
              placeholder="siz@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              Parol
            </label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
              placeholder="Kamida 6 belgi" />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-sky-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-sky-600 disabled:opacity-50">
            {loading ? 'Yaratilmoqda...' : 'Ro\'yxatdan o\'tish'}
          </button>
        </form>

        <p className="text-sm mt-6 text-center" style={{ color: 'var(--text-secondary)' }}>
          Hisobingiz bormi?{' '}
          <Link href="/login" className="text-sky-500 hover:underline">Kirish</Link>
        </p>

        <div className="text-xs mt-6 p-2 rounded" style={{ background: '#FEF3C7', color: '#78350F' }}>
          ⚠️ Bu haqiqiy autentifikatsiya emas. Ma'lumotlar faqat brauzeringizda saqlanadi.
        </div>
      </div>
    </main>
  );
}
