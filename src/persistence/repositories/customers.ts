import { db, type User } from '@/persistence/database';

// Customer modelini soddalashtirib, hozircha Session + Order asosida ishlaymiz
// To'liq Customer modeli keyingi bosqichda qo'shiladi

export interface CustomerRecord {
  id: string;
  displayName: string;
  contact?: string;
  preferredLanguage: string;
  notes?: string;
  createdAt: Date;
}

export async function listCustomers(): Promise<CustomerRecord[]> {
  const orders = await db.orders.toArray();
  const map = new Map<string, CustomerRecord>();
  for (const o of orders) {
    if (o.customerId && !map.has(o.customerId)) {
      map.set(o.customerId, {
        id: o.customerId,
        displayName: `Mijoz ${o.customerId.slice(0, 6)}`,
        preferredLanguage: 'uz',
        createdAt: o.createdAt,
      });
    }
  }
  return Array.from(map.values());
}
