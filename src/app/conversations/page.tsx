'use client';

import { useEffect, useState } from 'react';
import { db } from '@/persistence/database';
import type { Session } from '@/persistence/database';

export default function ConversationsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.sessions.toArray().then(s => {
      setSessions(s.reverse());
      setLoading(false);
    });
  }, []);

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Suhbatlar</h1>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      ) : sessions.length === 0 ? (
        <div className="text-center py-16 rounded-xl border"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Hozircha suhbatlar yo'q. Simulyatorda boshlang.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <div key={s.id} className="rounded-xl border p-4"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {s.id.slice(0, 8)}
                  </span>
                  <span className="ml-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                    {s.botId}
                  </span>
                </div>
                <span className="text-xs px-2 py-1 rounded-full"
                  style={{ background: '#E0E7FF', color: '#3730A3' }}>
                  {s.state}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {new Date(s.createdAt).toLocaleString()} • {s.cart.length} ta savat pozitsiyasi
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
