'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getOrder, updateOrderStatus } from '@/persistence/repositories/orders';
import { exportOrderPdf } from '@/fulfillment/receipts/exportOrderPdf';
import type { Order } from '@/persistence/database';

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const o = await getOrder(id);
    setOrder(o || null);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  if (loading) return <main className="p-6">Yuklanmoqda...</main>;
  if (!order) return <main className="p-6">Buyurtma topilmadi.</main>;

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {order.orderNumber}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <button onClick={() => exportOrderPdf(order)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">
          📄 PDF chek
        </button>
      </div>

      <div className="rounded-xl border p-4 mb-4"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Mahsulotlar</h2>
        <div className="space-y-2">
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <span style={{ color: 'var(--text-primary)' }}>{item.productName}</span>
                <span style={{ color: 'var(--text-secondary)' }}> × {item.quantity}</span>
              </div>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {(item.lineTotal / 100).toLocaleString()} UZS
              </span>
            </div>
          ))}
        </div>
        <div className="border-t mt-3 pt-3 text-sm space-y-1"
          style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Oraliq jami</span>
            <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
              {(order.subtotal / 100).toLocaleString()} UZS
            </span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Chegirma</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                -{(order.discount / 100).toLocaleString()} UZS
              </span>
            </div>
          )}
          {order.deliveryCharge > 0 && (
            <div className="flex justify-between">
              <span style={{ color: 'var(--text-secondary)' }}>Yetkazish</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {(order.deliveryCharge / 100).toLocaleString()} UZS
              </span>
            </div>
          )}
          <div className="flex justify-between font-semibold pt-1">
            <span style={{ color: 'var(--text-primary)' }}>Jami</span>
            <span className="font-mono" style={{ color: 'var(--text-primary)' }}>
              {(order.total / 100).toLocaleString()} UZS
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Status tarixi</h2>
        <ul className="text-sm space-y-1">
          {order.statusHistory.map((h, i) => (
            <li key={i} style={{ color: 'var(--text-secondary)' }}>
              {new Date(h.timestamp).toLocaleString()} — {h.status}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
