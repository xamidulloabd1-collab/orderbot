import Decimal from 'decimal.js';

export interface PricingInput {
  items: { unitPrice: number; quantity: number; addons: { price: number }[] }[];
  discountPercent?: number;
  discountFixed?: number;
  deliveryCharge?: number;
  taxPercent?: number;
}

export interface PricingResult {
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  tax: number;
  total: number;
}

export function calculatePricing(input: PricingInput): PricingResult {
  const subtotal = input.items.reduce((sum, item) => {
    const addonTotal = item.addons.reduce((s, a) => s.plus(a.price), new Decimal(0));
    const lineTotal = new Decimal(item.unitPrice).plus(addonTotal).times(item.quantity);
    return sum.plus(lineTotal);
  }, new Decimal(0));

  let discount = new Decimal(0);
  if (input.discountPercent) {
    discount = subtotal.times(input.discountPercent).dividedBy(100);
  } else if (input.discountFixed) {
    discount = new Decimal(input.discountFixed);
  }
  discount = Decimal.min(discount, subtotal);

  const discountedSubtotal = subtotal.minus(discount);
  const deliveryCharge = new Decimal(input.deliveryCharge || 0);
  const tax = input.taxPercent
    ? discountedSubtotal.times(input.taxPercent).dividedBy(100)
    : new Decimal(0);
  const total = discountedSubtotal.plus(deliveryCharge).plus(tax);

  return {
    subtotal: subtotal.toNumber(),
    discount: discount.toNumber(),
    deliveryCharge: deliveryCharge.toNumber(),
    tax: tax.toNumber(),
    total: total.toNumber(),
  };
}
