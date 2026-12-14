'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listOrders, updateOrderStatus, canTransition } from '@/persistence/repositories/orders';
import { exportOrdersXlsx } from '@/fulfillment/receipts/exportOrdersXlsx';
import { downloadCsv } from '@/fulfillment/receipts/exportCsv';
import type { Order } from '@/persistence/database';

const STATUS_LABELS: Record<string, string> = {
  new: 'Yangi', confirmed: 'Tasdiqlangan', preparing: 'Tayyorlanmoqda',
  ready: 'Tayyor', out_for_delivery: 'Yetkazilmoqda',
  completed: 'Yakunlangan', cancelled: 'Bekor qilingan',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  async function refresh() {
    setLoading(true);
    const all = await listOrders();
    setOrders(all);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  async function handleStatusChange(id: string, newStatus: string) {
    const res = await updateOrderStatus(id, newStatus);
    if (!res.ok) {
      alert(`Xatolik: ${res.reason}`);
      return;
    }
    await refresh();
  }

  function handleExportXlsx() { exportOrdersXlsx(filtered); }
  function handleExportCsv() {
    downloadCsv(
      `orders-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered.map(o => ({
        orderNumber: o.orderNumber, status: o.status,
        total: o.total / 100, paymentMethod: o.paymentMethod,
        createdAt: o.createdAt,
      }))
    );
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Buyurtmalar</h1>
        <div className="flex gap-2">
          <button onClick={handleExportCsv}
            className="border px-4 py-2 rounded-lg text-sm font-medium"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            📊 CSV
          </button>
          <button onClick={handleExportXlsx}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">
            📊 XLSX
          </button>
        </div>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
          <option value="all">Barchasi</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Buyurtmalar yo'q.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(o => (
            <div key={o.id} className="rounded-xl border p-4"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{o.orderNumber}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {new Date(o.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full"
                  style={{ background: '#E0E7FF', color: '#3730A3' }}>
                  {STATUS_LABELS[o.status] || o.status}
                </span>
              </div>
              <div className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                {o.items.length} pozitsiya • Jami: <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                  {(o.total / 100).toLocaleString()} UZS
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Link href={`/orders/${o.id}`}
                  className="text-sm px-3 py-1.5 rounded border"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                  Batafsil
                </Link>
                <select value={o.status}
                  onChange={e => handleStatusChange(o.id, e.target.value)}
                  className="text-sm border rounded-lg px-2 py-1"
                  style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
                  <option value={o.status}>{STATUS_LABELS[o.status]}</option>
                  {Object.entries(STATUS_LABELS)
                    .filter(([k]) => canTransition(o.status, k))
                    .map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
