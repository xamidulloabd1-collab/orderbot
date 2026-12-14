'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProduct, updateProduct } from '@/persistence/repositories/products';
import { listVariants, listAddons, createVariant, createAddon, deleteVariant, deleteAddon } from '@/persistence/repositories/variants';
import type { Product, ProductVariant, ProductAddon } from '@/persistence/database';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [addons, setAddons] = useState<ProductAddon[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const p = await getProduct(id);
    setProduct(p || null);
    if (p) {
      setVariants(await listVariants(id));
      setAddons(await listAddons(id));
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  if (loading) return <main className="p-6">Yuklanmoqda...</main>;
  if (!product) return <main className="p-6">Mahsulot topilmadi.</main>;

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{product.name}</h1>

      <div className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Asosiy ma'lumot</h2>
        <div className="text-sm space-y-1" style={{ color: 'var(--text-secondary)' }}>
          <div>SKU: <span style={{ color: 'var(--text-primary)' }}>{product.sku}</span></div>
          <div>Narx: <span style={{ color: 'var(--text-primary)' }}>{(product.price / 100).toLocaleString()} UZS</span></div>
          <div>Tavsif: <span style={{ color: 'var(--text-primary)' }}>{product.description}</span></div>
        </div>
      </div>

      <div className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Variantlar</h2>
        <VariantList variants={variants} onDelete={async (vid) => { await deleteVariant(vid); await load(); }} />
        <VariantForm productId={id} onCreated={load} />
      </div>

      <div className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Addons</h2>
        <AddonList addons={addons} onDelete={async (aid) => { await deleteAddon(aid); await load(); }} />
        <AddonForm productId={id} onCreated={load} />
      </div>
    </main>
  );
}

function VariantList({ variants, onDelete }: { variants: ProductVariant[]; onDelete: (id: string) => void }) {
  if (variants.length === 0) return <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>Variantlar yo'q.</p>;
  return (
    <div className="space-y-1 mb-3">
      {variants.map(v => (
        <div key={v.id} className="flex justify-between text-sm">
          <span style={{ color: 'var(--text-primary)' }}>
            {v.name} {v.priceAdjustment !== 0 && `(${v.priceAdjustment > 0 ? '+' : ''}${(v.priceAdjustment / 100).toLocaleString()} UZS)`}
          </span>
          <button onClick={() => onDelete(v.id)} className="text-xs text-red-600">✕</button>
        </div>
      ))}
    </div>
  );
}

function VariantForm({ productId, onCreated }: { productId: string; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [adjust, setAdjust] = useState('0');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createVariant({ productId, name, priceAdjustment: Math.round(Number(adjust) * 100) });
    setName(''); setAdjust('0');
    onCreated();
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Katta"
        className="flex-1 border rounded-lg px-2 py-1 text-sm"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
      <input type="number" value={adjust} onChange={e => setAdjust(e.target.value)} placeholder="+5000"
        className="w-24 border rounded-lg px-2 py-1 text-sm"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
      <button type="submit" className="bg-sky-500 text-white px-3 py-1 rounded text-sm">+</button>
    </form>
  );
}

function AddonList({ addons, onDelete }: { addons: ProductAddon[]; onDelete: (id: string) => void }) {
  if (addons.length === 0) return <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>Addonlar yo'q.</p>;
  return (
    <div className="space-y-1 mb-3">
      {addons.map(a => (
        <div key={a.id} className="flex justify-between text-sm">
          <span style={{ color: 'var(--text-primary)' }}>
            {a.name} (+{(a.price / 100).toLocaleString()} UZS)
          </span>
          <button onClick={() => onDelete(a.id)} className="text-xs text-red-600">✕</button>
        </div>
      ))}
    </div>
  );
}

function AddonForm({ productId, onCreated }: { productId: string; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('5000');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createAddon({ productId, name, price: Math.round(Number(price) * 100) });
    setName(''); setPrice('5000');
    onCreated();
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Pishloq"
        className="flex-1 border rounded-lg px-2 py-1 text-sm"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
      <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="5000"
        className="w-24 border rounded-lg px-2 py-1 text-sm"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }} />
      <button type="submit" className="bg-sky-500 text-white px-3 py-1 rounded text-sm">+</button>
    </form>
  );
}
