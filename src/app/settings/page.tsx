'use client';

import { useEffect, useState } from 'react';
import { db } from '@/persistence/database';
import { getCurrentUser, logout } from '@/persistence/repositories/auth';
import type { User } from '@/persistence/database';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => { getCurrentUser().then(setUser); }, []);

  async function handleBackup() {
    const data: Record<string, unknown> = {};
    for (const table of ['bots', 'flowNodes', 'flowEdges', 'products', 'orders', 'orderItems'] as const) {
      data[table] = await (db as any)[table].toArray();
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orderbot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      for (const table of ['bots', 'flowNodes', 'flowEdges', 'products', 'orders', 'orderItems'] as const) {
        if (parsed[table]) await (db as any)[table].bulkPut(parsed[table]);
      }
      alert('Zaxira tiklandi ✅');
    } catch {
      alert('Fayl noto\'g\'ri');
    }
  }

  async function handleDeleteAccount() {
    if (!user) return;
    if (!confirm('Hisob va barcha ma\'lumotlarni o\'chirishni tasdiqlaysizmi?')) return;
    await db.users.delete(user.id);
    logout();
    window.location.href = '/';
  }

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Sozlamalar</h1>

      {user && (
        <section className="rounded-xl border p-5"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Profil</h2>
          <div className="text-sm space-y-1" style={{ color: 'var(--text-secondary)' }}>
            <div>Ism: <span style={{ color: 'var(--text-primary)' }}>{user.name}</span></div>
            <div>Email: <span style={{ color: 'var(--text-primary)' }}>{user.email}</span></div>
          </div>
          <button onClick={handleDeleteAccount}
            className="mt-4 text-sm text-red-600 hover:underline">
            Hisobni o'chirish
          </button>
        </section>
      )}

      <section className="rounded-xl border p-5"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Zaxira nusxa</h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          Barcha ma'lumotlarni JSON faylga saqlang yoki tiklang.
        </p>
        <div className="flex gap-3">
          <button onClick={handleBackup}
            className="bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sky-600">
            💾 Zaxira olish
          </button>
          <label className="border rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            ⬆️ Tiklash
            <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
          </label>
        </div>
        <div className="text-xs mt-4 p-2 rounded" style={{ background: '#FEF3C7', color: '#78350F' }}>
          ⚠️ Zaxira faylida shaxsiy ma'lumotlar bo'lishi mumkin. Uni xavfsiz joyda saqlang.
        </div>
      </section>
    </main>
  );
}
