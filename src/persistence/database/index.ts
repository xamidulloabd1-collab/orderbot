import Dexie, { type EntityTable } from 'dexie';

export interface User {
  id: string; email: string; name: string; passwordHash: string;
  workspaceId: string; createdAt: Date;
}
export interface Workspace {
  id: string; name: string; ownerUserId: string;
  currency: string; timezone: string; createdAt: Date;
}
export interface Bot {
  id: string; workspaceId: string; name: string; description: string;
  status: 'draft' | 'ready_for_testing' | 'archived';
  defaultLanguage: string; supportedLanguages: string[];
  currency: string; createdAt: Date; updatedAt: Date;
}
export interface FlowNode {
  id: string; flowId: string; type: string;
  position: { x: number; y: number }; data: Record<string, unknown>;
}
export interface FlowEdge {
  id: string; flowId: string; source: string; target: string;
  sourceHandle?: string; targetHandle?: string;
}
export interface FlowVersion {
  id: string; flowId: string;
  version: number;
  nodes: FlowNode[];
  edges: FlowEdge[];
  createdAt: Date;
  note?: string;
}
export interface Product {
  id: string; workspaceId: string; categoryId: string;
  name: string; nameRu?: string; nameEn?: string;
  description: string; sku: string;
  price: number; currency: string;
  available: boolean; stockQuantity?: number;
}
export interface ProductVariant {
  id: string; productId: string;
  name: string; priceAdjustment: number;
  sku?: string; available: boolean; stockQuantity?: number;
}
export interface ProductAddon {
  id: string; productId: string;
  name: string; price: number; available: boolean;
}
export interface OrderItem {
  id: string; orderId: string; productId: string;
  productName: string; variantLabel?: string;
  addons: { name: string; price: number }[];
  quantity: number; unitPrice: number; lineTotal: number;
}
export interface Order {
  id: string; orderNumber: string; botId: string; sessionId: string;
  customerId?: string; items: OrderItem[];
  subtotal: number; discount: number; deliveryCharge: number; total: number;
  paymentMethod: string; status: string; createdAt: Date;
  statusHistory: { status: string; timestamp: Date }[];
  promoCode?: string;
}
export interface CartItem {
  productId: string; productName: string;
  variantId?: string; variantLabel?: string;
  addons: { id: string; name: string; price: number }[];
  quantity: number; unitPrice: number;
}
export interface Session {
  id: string; botId: string; flowVersionId: string;
  state: 'running' | 'waiting_input' | 'waiting_selection' | 'completed' | 'failed';
  variables: Record<string, unknown>;
  cart: CartItem[];
  currentNodeId?: string; createdAt: Date;
}
export interface Promotion {
  id: string; workspaceId: string;
  code: string; type: 'percent' | 'fixed' | 'free_delivery';
  value: number; minOrderAmount?: number;
  expiresAt?: Date; usageLimit?: number; usageCount: number;
  active: boolean;
}
export interface DeliveryZone {
  id: string; workspaceId: string;
  name: string; charge: number;
  freeThreshold?: number; estimatedMinutes?: number;
  active: boolean;
}

export const db = new Dexie('OrderBotDB') as Dexie & {
  users: EntityTable<User, 'id'>;
  workspaces: EntityTable<Workspace, 'id'>;
  bots: EntityTable<Bot, 'id'>;
  flowNodes: EntityTable<FlowNode, 'id'>;
  flowEdges: EntityTable<FlowEdge, 'id'>;
  flowVersions: EntityTable<FlowVersion, 'id'>;
  products: EntityTable<Product, 'id'>;
  productVariants: EntityTable<ProductVariant, 'id'>;
  productAddons: EntityTable<ProductAddon, 'id'>;
  orders: EntityTable<Order, 'id'>;
  orderItems: EntityTable<OrderItem, 'id'>;
  sessions: EntityTable<Session, 'id'>;
  promotions: EntityTable<Promotion, 'id'>;
  deliveryZones: EntityTable<DeliveryZone, 'id'>;
};

db.version(5).stores({
  users: 'id, email, workspaceId',
  workspaces: 'id, ownerUserId',
  bots: 'id, workspaceId, status, name',
  flowNodes: 'id, flowId, type',
  flowEdges: 'id, flowId, source, target',
  flowVersions: 'id, flowId, version',
  products: 'id, workspaceId, categoryId, sku, available',
  productVariants: 'id, productId',
  productAddons: 'id, productId',
  orders: 'id, orderNumber, botId, status, createdAt',
  orderItems: 'id, orderId, productId',
  sessions: 'id, botId, state, createdAt',
  promotions: 'id, workspaceId, code, active',
  deliveryZones: 'id, workspaceId, active',
});
