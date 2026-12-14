'use client';

import { useEffect, useState } from 'react';
import { listCustomers, type CustomerRecord } from '@/persistence/repositories/customers';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listCustomers().then(c => { setCustomers(c); setLoading(false); });
  }, []);

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Mijozlar</h1>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : customers.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Hozircha mijozlar yo'q. Simulyatorda buyurtma yarating.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--canvas-bg)' }}>
                <th className="text-left p-3" style={{ color: 'var(--text-secondary)' }}>ID</th>
                <th className="text-left p-3" style={{ color: 'var(--text-secondary)' }}>Ism</th>
                <th className="text-left p-3" style={{ color: 'var(--text-secondary)' }}>Til</th>
                <th className="text-left p-3" style={{ color: 'var(--text-secondary)' }}>Sana</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id} className="border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <td className="p-3 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {c.id.slice(0, 8)}
                  </td>
                  <td className="p-3" style={{ color: 'var(--text-primary)' }}>{c.displayName}</td>
                  <td className="p-3" style={{ color: 'var(--text-primary)' }}>{c.preferredLanguage}</td>
                  <td className="p-3" style={{ color: 'var(--text-secondary)' }}>
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
