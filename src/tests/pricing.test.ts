import { describe, it, expect } from 'vitest';
import { calculatePricing } from '@/commerce/pricing-engine/calculate';

describe('Pricing Engine Acceptance (Spec §58)', () => {
  it('Scenario A: 2×35,000 + 1×10,000 = 80,000 UZS', () => {
    const r = calculatePricing({
      items: [
        { unitPrice: 3500000, quantity: 2, addons: [] },
        { unitPrice: 1000000, quantity: 1, addons: [] },
      ],
    });
    expect(r.subtotal).toBe(8000000);
  });

  it('Scenario B: 80,000 - 10% + 15,000 delivery = 87,000 UZS', () => {
    const r = calculatePricing({
      items: [
        { unitPrice: 3500000, quantity: 2, addons: [] },
        { unitPrice: 1000000, quantity: 1, addons: [] },
      ],
      discountPercent: 10,
      deliveryCharge: 1500000,
    });
    expect(r.subtotal).toBe(8000000);
    expect(r.discount).toBe(800000);
    expect(r.total).toBe(8700000);
  });

  it('Scenario C: (35,000 + 5,000 addon) × 2 = 80,000 UZS', () => {
    const r = calculatePricing({
      items: [{ unitPrice: 3500000, quantity: 2, addons: [{ price: 500000 }] }],
    });
    expect(r.subtotal).toBe(8000000);
  });
});
