'use client';

import { useEffect, useState } from 'react';
import { listOrders } from '@/persistence/repositories/orders';
import { db } from '@/persistence/database';
import type { Order } from '@/persistence/database';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  new: '#229ED9', confirmed: '#2DD4BF', preparing: '#F59E0B',
  ready: '#8B5CF6', out_for_delivery: '#EC4899',
  completed: '#10B981', cancelled: '#EF4444',
};

export default function AnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listOrders().then(all => { setOrders(all); setLoading(false); });
  }, []);

  if (loading) return <main className="p-6">Yuklanmoqda...</main>;

  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const avgOrderValue = totalOrders > 0
    ? orders.reduce((s, o) => s + o.total, 0) / totalOrders / 100
    : 0;

  // Status bo'yicha taqsimot
  const statusData = Object.keys(STATUS_COLORS).map(s => ({
    name: s,
    value: orders.filter(o => o.status === s).length,
  })).filter(d => d.value > 0);

  // Oxirgi 7 kun buyurtmalar
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
  const dailyData = days.map(day => ({
    day: day.slice(5),
    count: orders.filter(o => o.createdAt.toISOString().slice(0, 10) === day).length,
  }));

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Analitika</h1>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border p-4"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Jami buyurtmalar</div>
          <div className="text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
            {totalOrders}
          </div>
        </div>
        <div className="rounded-xl border p-4"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Yakunlangan</div>
          <div className="text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
            {completedOrders}
          </div>
        </div>
        <div className="rounded-xl border p-4"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>O'rtacha chek</div>
          <div className="text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
            {avgOrderValue.toLocaleString()} UZS
          </div>
        </div>
      </div>

      {totalOrders === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Hali buyurtma yo'q. Simulyatorda buyurtma yarating.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border p-4"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
            <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
              Status bo'yicha taqsimot
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`}>
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.name] || '#94A3B8'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border p-4"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
            <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
              Oxirgi 7 kun
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#229ED9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </main>
  );
}
