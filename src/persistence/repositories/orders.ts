import { db, type Order, type OrderItem, type CartItem } from '@/persistence/database';
import { calculatePricing } from '@/commerce/pricing-engine/calculate';

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['out_for_delivery', 'completed', 'cancelled'],
  out_for_delivery: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function canTransition(current: string, next: string): boolean {
  return ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
}

export async function listOrders(botId?: string): Promise<Order[]> {
  if (botId) return db.orders.where('botId').equals(botId).reverse().sortBy('createdAt');
  return db.orders.reverse().sortBy('createdAt');
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return db.orders.get(id);
}

export async function createOrderFromCart(input: {
  botId: string; sessionId: string; customerId?: string;
  cart: CartItem[]; paymentMethod: string;
  deliveryCharge?: number; discountPercent?: number;
  discountFixed?: number; taxPercent?: number; promoCode?: string;
}): Promise<Order> {
  const existing = await db.orders.where('sessionId').equals(input.sessionId).first();
  if (existing) return existing;

  const pricing = calculatePricing({
    items: input.cart.map(c => ({
      unitPrice: c.unitPrice, quantity: c.quantity,
      addons: c.addons.map(a => ({ price: a.price })),
    })),
    discountPercent: input.discountPercent,
    discountFixed: input.discountFixed,
    deliveryCharge: input.deliveryCharge,
    taxPercent: input.taxPercent,
  });

  const now = new Date();
  const orderNumber = `ORD-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Math.floor(Math.random()*9000)+1000}`;
  const orderId = crypto.randomUUID();

  const order: Order = {
    id: orderId, orderNumber,
    botId: input.botId, sessionId: input.sessionId,
    customerId: input.customerId,
    items: [], subtotal: pricing.subtotal,
    discount: pricing.discount,
    deliveryCharge: pricing.deliveryCharge,
    total: pricing.total,
    paymentMethod: input.paymentMethod,
    status: 'new', createdAt: now,
    statusHistory: [{ status: 'new', timestamp: now }],
    promoCode: input.promoCode,
  };

  const orderItems: OrderItem[] = input.cart.map(c => {
    const addonTotal = c.addons.reduce((s, a) => s + a.price, 0);
    const lineTotal = (c.unitPrice + addonTotal) * c.quantity;
    return {
      id: crypto.randomUUID(), orderId,
      productId: c.productId, productName: c.productName,
      variantLabel: c.variantLabel,
      addons: c.addons.map(a => ({ name: a.name, price: a.price })),
      quantity: c.quantity, unitPrice: c.unitPrice, lineTotal,
    };
  });
  order.items = orderItems;

  await db.transaction('rw', db.orders, db.orderItems, async () => {
    await db.orders.add(order);
    await db.orderItems.bulkAdd(orderItems);
  });

  return order;
}

export async function updateOrderStatus(id: string, status: string): Promise<{ ok: boolean; reason?: string }> {
  const order = await db.orders.get(id);
  if (!order) return { ok: false, reason: 'Buyurtma topilmadi' };
  if (order.status === status) return { ok: true };
  if (!canTransition(order.status, status)) {
    return { ok: false, reason: `"${order.status}" dan "${status}" ga o'tib bo'lmaydi` };
  }
  await db.orders.update(id, {
    status,
    statusHistory: [...order.statusHistory, { status, timestamp: new Date() }],
  });
  return { ok: true };
}
