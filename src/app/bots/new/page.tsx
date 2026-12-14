'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBot } from '@/persistence/repositories/bots';

const schema = z.object({
  name: z.string().min(2, 'Nom kamida 2 ta belgidan iborat bo\'lishi kerak'),
  description: z.string().max(200, 'Tavsif 200 belgidan oshmasligi kerak').optional(),
  defaultLanguage: z.enum(['uz', 'ru', 'en']),
  currency: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export default function NewBotPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      defaultLanguage: 'uz',
      currency: 'UZS',
    },
  });

  async function onSubmit(data: FormData) {
    setSubmitting(true);
    setError(null);
    try {
      const bot = await createBot({
        name: data.name,
        description: data.description || '',
        defaultLanguage: data.defaultLanguage,
        currency: data.currency,
      });
      router.push(`/studio/${bot.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik yuz berdi');
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
        Yangi bot yaratish
      </h1>
      <p className="mb-8 text-sm" style={{ color: 'var(--text-secondary)' }}>
        Bot yaratilgach, siz Flow Studio ga o'tasiz va vizual konstruktorda ishlaysiz.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
            Bot nomi *
          </label>
          <input {...register('name')}
            className="w-full border rounded-lg px-4 py-2.5 text-sm"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
            placeholder="Masalan: Fast Food Bot" />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
            Tavsif
          </label>
          <textarea {...register('description')}
            rows={3}
            className="w-full border rounded-lg px-4 py-2.5 text-sm"
            style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
            placeholder="Bu bot nima qiladi?" />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              Asosiy til *
            </label>
            <select {...register('defaultLanguage')}
              className="w-full border rounded-lg px-4 py-2.5 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
              <option value="uz">O'zbek (Lotin)</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              Valyuta *
            </label>
            <select {...register('currency')}
              className="w-full border rounded-lg px-4 py-2.5 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
              <option value="UZS">UZS — O'zbek so'mi</option>
              <option value="USD">USD — AQSh dollari</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting}
            className="bg-sky-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-sky-600 disabled:opacity-50">
            {submitting ? 'Yaratilmoqda...' : 'Bot yaratish'}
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
