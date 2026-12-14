'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listProducts, deleteProduct } from '@/persistence/repositories/products';
import { downloadCsv } from '@/fulfillment/receipts/exportCsv';
import type { Product } from '@/persistence/database';

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const all = await listProducts();
    setProducts(all);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" mahsulotini o'chirishni tasdiqlaysizmi?`)) return;
    await deleteProduct(id);
    await refresh();
  }

  function handleExportCsv() {
    downloadCsv(`products-${new Date().toISOString().slice(0, 10)}.csv`, products.map(p => ({
      id: p.id, name: p.name, sku: p.sku,
      category: p.categoryId, price: p.price / 100,
      currency: p.currency, available: p.available,
    })));
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Katalog</h1>
        <div className="flex gap-2">
          <button onClick={handleExportCsv}
            className="border px-4 py-2 rounded-lg text-sm font-medium"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>📊 CSV</button>
          <Link href="/catalog/new"
            className="bg-sky-500 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-sky-600">
            + Yangi mahsulot
          </Link>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : products.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Katalog hozircha bo'sh.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="rounded-xl border p-4"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <div className="flex justify-between mb-2">
                <Link href={`/catalog/${p.id}`} className="font-semibold hover:text-sky-500"
                  style={{ color: 'var(--text-primary)' }}>{p.name}</Link>
                <span className="text-xs px-2 py-0.5 rounded"
                  style={{ background: p.available ? '#D1FAE5' : '#FEE2E2',
                           color: p.available ? '#065F46' : '#991B1B' }}>
                  {p.available ? 'Mavjud' : 'Yo\'q'}
                </span>
              </div>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{p.description}</p>
              <div className="flex justify-between items-center">
                <span className="font-mono text-sm" style={{ color: 'var(--text-primary)' }}>
                  {(p.price / 100).toLocaleString()} {p.currency}
                </span>
                <button onClick={() => handleDelete(p.id, p.name)}
                  className="text-xs text-red-600">O'chirish</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
