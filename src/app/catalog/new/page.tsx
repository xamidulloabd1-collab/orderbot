'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/persistence/repositories/products';

export default function NewProductPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('general');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createProduct({
        name, description, sku,
        price: Math.round(Number(price) * 100),
        currency: 'UZS',
        categoryId: category,
      });
      router.push('/catalog');
    } catch (err) {
      alert('Xatolik: ' + (err instanceof Error ? err.message : 'noma\'lum'));
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Yangi mahsulot</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Nom *</label>
          <input value={name} onChange={e => setName(e.target.value)} required
            className="w-full border rounded-lg px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Tavsif</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
            className="w-full border rounded-lg px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>SKU</label>
            <input value={sku} onChange={e => setSku(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm font-mono"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Narx (UZS) *</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Kategoriya</label>
          <input value={category} onChange={e => setCategory(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="bg-sky-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-sky-600 disabled:opacity-50">
            {loading ? 'Yaratilmoqda...' : 'Mahsulot yaratish'}
          </button>
          <button type="button" onClick={() => router.back()}
            className="border px-6 py-2.5 rounded-lg font-medium"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            Bekor qilish
          </button>
        </div>
      </form>
    </main>
  );
}
