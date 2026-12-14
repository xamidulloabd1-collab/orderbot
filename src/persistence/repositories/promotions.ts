import { db, type Promotion } from '@/persistence/database';
import Decimal from 'decimal.js';

export async function listPromotions(workspaceId = 'default'): Promise<Promotion[]> {
  return db.promotions.where('workspaceId').equals(workspaceId).toArray();
}

export async function createPromotion(input: {
  code: string; type: 'percent' | 'fixed' | 'free_delivery';
  value: number; minOrderAmount?: number;
  expiresAt?: Date; usageLimit?: number; workspaceId?: string;
}): Promise<Promotion> {
  const promo: Promotion = {
    id: crypto.randomUUID(),
    workspaceId: input.workspaceId || 'default',
    code: input.code.toUpperCase(),
    type: input.type,
    value: input.value,
    minOrderAmount: input.minOrderAmount,
    expiresAt: input.expiresAt,
    usageLimit: input.usageLimit,
    usageCount: 0,
    active: true,
  };
  await db.promotions.add(promo);
  return promo;
}

export async function deletePromotion(id: string): Promise<void> {
  await db.promotions.delete(id);
}

export interface PromoValidation {
  valid: boolean;
  reason?: string;
  discount: number;
  freeDelivery: boolean;
}

export async function validatePromo(
  code: string, subtotal: number
): Promise<PromoValidation> {
  const promo = await db.promotions.where('code').equals(code.toUpperCase()).first();
  if (!promo) return { valid: false, reason: 'Promo kod topilmadi', discount: 0, freeDelivery: false };
  if (!promo.active) return { valid: false, reason: 'Promo kod faol emas', discount: 0, freeDelivery: false };
  if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
    return { valid: false, reason: 'Promo kod muddati tugagan', discount: 0, freeDelivery: false };
  }
  if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
    return { valid: false, reason: 'Promo kod limiti tugagan', discount: 0, freeDelivery: false };
  }
  if (promo.minOrderAmount && subtotal < promo.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimal buyurtma: ${(promo.minOrderAmount / 100).toLocaleString()} UZS`,
      discount: 0, freeDelivery: false,
    };
  }

  let discount = 0;
  let freeDelivery = false;

  if (promo.type === 'percent') {
    discount = new Decimal(subtotal).times(promo.value).dividedBy(100).toNumber();
  } else if (promo.type === 'fixed') {
    discount = new Decimal(promo.value).toNumber();
  } else if (promo.type === 'free_delivery') {
    freeDelivery = true;
  }

  return { valid: true, discount, freeDelivery };
}
