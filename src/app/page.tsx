import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: 'var(--canvas-bg)' }}>
      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Buyurtmalarni avtomatlashtiring.<br />
            <span className="text-sky-500">Savdoni rivojlantiring.</span>
          </h1>
          <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>
            Telegram buyurtma botlarini kod yozmasdan, vizual konstruktorda yarating.
            Barcha ma'lumotlar brauzeringizda saqlanadi.
          </p>
          <div className="flex gap-3">
            <Link href="/bots/new"
              className="bg-sky-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-sky-600">
              Bot yaratish
            </Link>
            <Link href="/templates"
              className="border px-6 py-3 rounded-lg font-medium hover:opacity-80"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
              Shablonlar
            </Link>
          </div>
        </div>
        <div className="rounded-2xl shadow-xl p-6 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border-color)' }}>
          <div className="text-xs font-mono mb-3" style={{ color: 'var(--text-secondary)' }}>
            FLOW PREVIEW
          </div>
          <div className="space-y-3">
            <div className="bg-sky-50 dark:bg-sky-900/20 border-2 border-sky-200 dark:border-sky-700 rounded-lg p-3 text-sm" style={{ color: 'var(--text-primary)' }}>
              🟦 Start → Salomlashish
            </div>
            <div className="text-center" style={{ color: 'var(--text-secondary)' }}>↓</div>
            <div className="bg-teal-50 dark:bg-teal-900/20 border-2 border-teal-200 dark:border-teal-700 rounded-lg p-3 text-sm" style={{ color: 'var(--text-primary)' }}>
              🟩 Mahsulot tanlash
            </div>
            <div className="text-center" style={{ color: 'var(--text-secondary)' }}>↓</div>
            <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-700 rounded-lg p-3 text-sm" style={{ color: 'var(--text-primary)' }}>
              🟨 Savatga qo'shish → Buyurtma
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
