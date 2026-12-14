'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listBots, deleteBot, duplicateBot } from '@/persistence/repositories/bots';
import { seedDemoData } from '@/bot-library/templates/seed';
import type { Bot } from '@/persistence/database';

export default function BotsPage() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'draft' | 'ready_for_testing' | 'archived'>('all');

  async function refresh() {
    setLoading(true);
    await seedDemoData();
    const all = await listBots();
    setBots(all);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  const filtered = bots.filter(b => {
    if (filter !== 'all' && b.status !== filter) return false;
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" botini o'chirishni tasdiqlaysizmi?`)) return;
    await deleteBot(id);
    await refresh();
  }

  async function handleDuplicate(id: string) {
    await duplicateBot(id);
    await refresh();
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Botlarim
        </h1>
        <Link href="/bots/new"
          className="bg-sky-500 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-sky-600">
          + Yangi bot
        </Link>
      </div>

      <div className="flex gap-3 mb-6">
        <input type="text" placeholder="Bot nomi bo'yicha qidirish..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 border rounded-lg px-4 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        <select value={filter} onChange={e => setFilter(e.target.value as typeof filter)}
          className="border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
          <option value="all">Barchasi</option>
          <option value="draft">Qoralama</option>
          <option value="ready_for_testing">Testga tayyor</option>
          <option value="archived">Arxivlangan</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
            {search ? "Qidiruv bo'yicha bot topilmadi." : "Hali bot yaratmadingiz."}
          </p>
          {!search && (
            <Link href="/bots/new"
              className="inline-block bg-sky-500 text-white px-5 py-2.5 rounded-lg font-medium">
              Birinchi botni yaratish
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(bot => (
            <div key={bot.id} className="rounded-xl border p-4 flex flex-col"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{bot.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  bot.status === 'ready_for_testing' ? 'bg-teal-100 text-teal-800' :
                  bot.status === 'draft' ? 'bg-slate-100 text-slate-700' :
                  'bg-amber-100 text-amber-800'}`}>
                  {bot.status === 'draft' ? 'Qoralama' :
                   bot.status === 'ready_for_testing' ? 'Testga tayyor' : 'Arxivlangan'}
                </span>
              </div>
              <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {bot.description || "Tavsif yo'q"}
              </p>
              <div className="mt-auto flex gap-2">
                <Link href={`/studio/${bot.id}`}
                  className="flex-1 text-center bg-sky-500 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-sky-600">
                  Studio
                </Link>
                <button onClick={() => handleDuplicate(bot.id)}
                  className="text-sm px-3 py-1.5 rounded-lg border"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>Nusxa</button>
                <button onClick={() => handleDelete(bot.id, bot.name)}
                  className="text-sm px-3 py-1.5 rounded-lg border text-red-600"
                  style={{ borderColor: 'var(--border-color)' }}>O'chirish</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
