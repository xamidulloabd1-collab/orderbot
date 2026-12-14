export default function HelpPage() {
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Yordam</h1>

      <section className="rounded-xl border p-5"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
          OrderBot nima?
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          OrderBot — Telegram buyurtma botlarini kod yozmasdan yaratish uchun vizual konstruktor.
          Barcha ma'lumotlar brauzeringizda saqlanadi.
        </p>
      </section>

      <section className="rounded-xl border p-5"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
          Qanday boshlash kerak?
        </h2>
        <ol className="text-sm space-y-1 list-decimal list-inside" style={{ color: 'var(--text-secondary)' }}>
          <li>Ro'yxatdan o'ting</li>
          <li>Yangi bot yarating yoki shablondan tanlang</li>
          <li>Flow Studio'da node'larni ulang</li>
          <li>Simulyatorda sinab ko'ring</li>
          <li>Buyurtmalarni boshqaring</li>
        </ol>
      </section>

      <section className="rounded-xl border p-5"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
          Telegram bilan bog'lanadimi?
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Yo'q. OrderBot hozircha faqat mahalliy simulyatsiya bilan ishlaydi.
          Haqiqiy Telegram integratsiyasi kelajakda backend qo'shilganda amalga oshiriladi.
        </p>
      </section>
    </main>
  );
}
