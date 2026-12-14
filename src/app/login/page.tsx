'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login } from '@/persistence/repositories/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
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
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Kirish</h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Lokal hisobingizga kiring.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Parol</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>
          )}
          <button type="submit" disabled={loading}
            className="w-full bg-sky-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-sky-600 disabled:opacity-50">
            {loading ? 'Kirish...' : 'Kirish'}
          </button>
        </form>
        <p className="text-sm mt-6 text-center" style={{ color: 'var(--text-secondary)' }}>
          Hisobingiz yo'qmi?{' '}
          <Link href="/register" className="text-sky-500 hover:underline">Ro'yxatdan o'tish</Link>
        </p>
      </div>
    </main>
  );
}
