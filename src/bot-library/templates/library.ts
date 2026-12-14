import { db } from '@/persistence/database';
import type { Bot, FlowNode, FlowEdge, Product } from '@/persistence/database';

export interface BotTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
}

export const TEMPLATES: BotTemplate[] = [
  { id: 'fast-food', name: 'Fast Food Bot', description: 'Burger, hot-dog, kartoshka', icon: '🍔', category: 'restoran' },
  { id: 'coffee', name: 'Coffee Shop Bot', description: 'Qahva va pishiriqlar', icon: '☕', category: 'kafe' },
  { id: 'grocery', name: 'Grocery Bot', description: 'Oziq-ovqat do\'koni', icon: '🛒', category: 'do\'kon' },
  { id: 'clothing', name: 'Clothing Store Bot', description: 'Kiyim-kechak', icon: '👕', category: 'do\'kon' },
];

export async function instantiateTemplate(templateId: string): Promise<Bot> {
  const template = TEMPLATES.find(t => t.id === templateId);
  if (!template) throw new Error('Shablon topilmadi');

  const botId = crypto.randomUUID();
  const now = new Date();

  const bot: Bot = {
    id: botId,
    workspaceId: 'default',
    name: template.name,
    description: template.description,
    status: 'draft',
    defaultLanguage: 'uz',
    supportedLanguages: ['uz', 'ru', 'en'],
    currency: 'UZS',
    createdAt: now,
    updatedAt: now,
  };

  const nodes: FlowNode[] = [
    { id: `${botId}-start`, flowId: botId, type: 'start',
      position: { x: 250, y: 50 }, data: {} },
    { id: `${botId}-welcome`, flowId: botId, type: 'text_message',
      position: { x: 250, y: 180 },
      data: { message: `Xush kelibsiz! ${template.name} ga. Buyurtma berishni xohlaysizmi?`,
              language: 'uz', waitForInput: false } },
    { id: `${botId}-menu`, flowId: botId, type: 'catalog',
      position: { x: 250, y: 320 }, data: {} },
    { id: `${botId}-order`, flowId: botId, type: 'create_order',
      position: { x: 250, y: 460 }, data: {} },
    { id: `${botId}-end`, flowId: botId, type: 'end_conversation',
      position: { x: 250, y: 600 }, data: {} },
  ];

  const edges: FlowEdge[] = [
    { id: `${botId}-e1`, flowId: botId, source: `${botId}-start`, target: `${botId}-welcome` },
    { id: `${botId}-e2`, flowId: botId, source: `${botId}-welcome`, target: `${botId}-menu` },
    { id: `${botId}-e3`, flowId: botId, source: `${botId}-menu`, target: `${botId}-order` },
    { id: `${botId}-e4`, flowId: botId, source: `${botId}-order`, target: `${botId}-end` },
  ];

  const products: Product[] = templateProducts(botId, templateId);

  await db.transaction('rw', db.bots, db.flowNodes, db.flowEdges, db.products, async () => {
    await db.bots.add(bot);
    await db.flowNodes.bulkAdd(nodes);
    await db.flowEdges.bulkAdd(edges);
    if (products.length > 0) await db.products.bulkAdd(products);
  });

  return bot;
}

function templateProducts(botId: string, templateId: string): Product[] {
  if (templateId === 'fast-food') {
    return [
      { id: `${botId}-p1`, workspaceId: 'default', categoryId: 'burgers',
        name: 'Klassik Burger', description: 'Mol go\'shti, pishloq',
        sku: 'FF-001', price: 3500000, currency: 'UZS', available: true },
      { id: `${botId}-p2`, workspaceId: 'default', categoryId: 'burgers',
        name: 'Chizburger', description: 'Ikki qatlam pishloq',
        sku: 'FF-002', price: 4000000, currency: 'UZS', available: true },
      { id: `${botId}-p3`, workspaceId: 'default', categoryId: 'drinks',
        name: 'Coca-Cola 0.5L', description: 'Sovuq ichimlik',
        sku: 'FF-003', price: 1000000, currency: 'UZS', available: true },
    ];
  }
  if (templateId === 'coffee') {
    return [
      { id: `${botId}-p1`, workspaceId: 'default', categoryId: 'coffee',
        name: 'Latte', description: 'Sutli qahva',
        sku: 'CF-001', price: 2500000, currency: 'UZS', available: true },
      { id: `${botId}-p2`, workspaceId: 'default', categoryId: 'coffee',
        name: 'Cappuccino', description: 'Klassik kapuchino',
        sku: 'CF-002', price: 2200000, currency: 'UZS', available: true },
      { id: `${botId}-p3`, workspaceId: 'default', categoryId: 'bakery',
        name: 'Croissant', description: 'Fransuz kruassani',
        sku: 'CF-003', price: 1500000, currency: 'UZS', available: true },
    ];
  }
  if (templateId === 'grocery') {
    return [
      { id: `${botId}-p1`, workspaceId: 'default', categoryId: 'food',
        name: 'Non (patir)', description: 'Yangi pishirilgan',
        sku: 'GR-001', price: 400000, currency: 'UZS', available: true },
      { id: `${botId}-p2`, workspaceId: 'default', categoryId: 'food',
        name: 'Sut 1L', description: 'Tabiiy sut',
        sku: 'GR-002', price: 1200000, currency: 'UZS', available: true },
      { id: `${botId}-p3`, workspaceId: 'default', categoryId: 'food',
        name: 'Tuxum (10 ta)', description: 'Fermer tuxumi',
        sku: 'GR-003', price: 1800000, currency: 'UZS', available: true },
    ];
  }
  if (templateId === 'clothing') {
    return [
      { id: `${botId}-p1`, workspaceId: 'default', categoryId: 'men',
        name: 'Erkaklar futbolkasi', description: 'Paxta 100%',
        sku: 'CL-001', price: 12000000, currency: 'UZS', available: true },
      { id: `${botId}-p2`, workspaceId: 'default', categoryId: 'women',
        name: 'Ayollar ko\'ylagi', description: 'Yozgi ko\'ylak',
        sku: 'CL-002', price: 25000000, currency: 'UZS', available: true },
    ];
  }
  return [];
}
