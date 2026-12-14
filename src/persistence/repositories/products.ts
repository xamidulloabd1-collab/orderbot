import { db, type Product } from '@/persistence/database';

export async function listProducts(workspaceId = 'default'): Promise<Product[]> {
  return db.products.where('workspaceId').equals(workspaceId).toArray();
}

export async function listProductsByCategory(categoryId: string): Promise<Product[]> {
  return db.products.where('categoryId').equals(categoryId).toArray();
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return db.products.get(id);
}

export async function createProduct(input: {
  name: string; description: string; sku: string;
  price: number; currency: string; categoryId?: string;
  workspaceId?: string; available?: boolean; stockQuantity?: number;
}): Promise<Product> {
  const product: Product = {
    id: crypto.randomUUID(),
    workspaceId: input.workspaceId || 'default',
    categoryId: input.categoryId || 'uncategorized',
    name: input.name,
    description: input.description,
    sku: input.sku,
    price: input.price,
    currency: input.currency,
    available: input.available ?? true,
    stockQuantity: input.stockQuantity,
  };
  await db.products.add(product);
  return product;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<void> {
  await db.products.update(id, patch);
}

export async function deleteProduct(id: string): Promise<void> {
  await db.products.delete(id);
}
