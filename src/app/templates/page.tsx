'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TEMPLATES, instantiateTemplate } from '@/bot-library/templates/library';

export default function TemplatesPage() {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleUse(templateId: string) {
    setLoadingId(templateId);
    try {
      const bot = await instantiateTemplate(templateId);
      router.push(`/studio/${bot.id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Xatolik');
      setLoadingId(null);
    }
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Bot shablonlari</h1>
      <p className="mb-8 text-sm" style={{ color: 'var(--text-secondary)' }}>
        Tayyor shablonni tanlang — u nusxalanib, sizning studyingizga o'tkaziladi.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map(t => (
          <div key={t.id} className="rounded-xl border p-5 flex flex-col"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
            <div className="text-4xl mb-3">{t.icon}</div>
            <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{t.name}</h3>
            <p className="text-sm mb-4 flex-1" style={{ color: 'var(--text-secondary)' }}>
              {t.description}
            </p>
            <button onClick={() => handleUse(t.id)} disabled={loadingId === t.id}
              className="bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sky-600 disabled:opacity-50">
              {loadingId === t.id ? 'Yaratilmoqda...' : 'Shablondan yaratish'}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
