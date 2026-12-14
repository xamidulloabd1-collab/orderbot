import { db, type ProductVariant, type ProductAddon } from '@/persistence/database';

export async function listVariants(productId: string): Promise<ProductVariant[]> {
  return db.productVariants.where('productId').equals(productId).toArray();
}

export async function listAddons(productId: string): Promise<ProductAddon[]> {
  return db.productAddons.where('productId').equals(productId).toArray();
}

export async function createVariant(input: {
  productId: string; name: string; priceAdjustment: number;
  sku?: string; available?: boolean; stockQuantity?: number;
}): Promise<ProductVariant> {
  const variant: ProductVariant = {
    id: crypto.randomUUID(),
    productId: input.productId,
    name: input.name,
    priceAdjustment: input.priceAdjustment,
    sku: input.sku,
    available: input.available ?? true,
    stockQuantity: input.stockQuantity,
  };
  await db.productVariants.add(variant);
  return variant;
}

export async function createAddon(input: {
  productId: string; name: string; price: number; available?: boolean;
}): Promise<ProductAddon> {
  const addon: ProductAddon = {
    id: crypto.randomUUID(),
    productId: input.productId,
    name: input.name,
    price: input.price,
    available: input.available ?? true,
  };
  await db.productAddons.add(addon);
  return addon;
}

export async function deleteVariant(id: string): Promise<void> {
  await db.productVariants.delete(id);
}

export async function deleteAddon(id: string): Promise<void> {
  await db.productAddons.delete(id);
}
