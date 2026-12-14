'use client';

import { useEffect, useState } from 'react';
import { listPromotions, createPromotion, deletePromotion } from '@/persistence/repositories/promotions';
import type { Promotion } from '@/persistence/database';

export default function PromotionsPage() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed' | 'free_delivery'>('percent');
  const [value, setValue] = useState('10');

  async function refresh() {
    setLoading(true);
    const all = await listPromotions();
    setPromos(all);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    await createPromotion({
      code: code.toUpperCase(),
      type,
      value: type === 'percent' ? Number(value) : Math.round(Number(value) * 100),
    });
    setCode('');
    await refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Promo kodni o'chirishni tasdiqlaysizmi?")) return;
    await deletePromotion(id);
    await refresh();
  }

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Promo kodlar</h1>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6 flex-wrap">
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="SUMMER25"
          className="border rounded-lg px-3 py-2 text-sm font-mono"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        <select value={type} onChange={e => setType(e.target.value as 'percent' | 'fixed' | 'free_delivery')}
          className="border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
          <option value="percent">Foiz chegirma</option>
          <option value="fixed">Aniq chegirma (UZS)</option>
          <option value="free_delivery">Bepul yetkazish</option>
        </select>
        {type !== 'free_delivery' && (
          <input type="number" value={value} onChange={e => setValue(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-28"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        )}
        <button type="submit" className="bg-sky-500 text-white px-5 py-2 rounded-lg text-sm font-medium">
          + Qo'shish
        </button>
      </form>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : promos.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Hozircha promo kodlar yo'q.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {promos.map(p => (
            <div key={p.id} className="rounded-xl border p-4 flex items-center justify-between"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <div>
                <div className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>{p.code}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {p.type === 'percent' ? `${p.value}% chegirma` :
                   p.type === 'fixed' ? `-${(p.value / 100).toLocaleString()} UZS` :
                   'Bepul yetkazish'}
                </div>
              </div>
              <button onClick={() => handleDelete(p.id)} className="text-xs text-red-600">O'chirish</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
