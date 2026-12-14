import { db } from '@/persistence/database';
import type { Bot, FlowNode, FlowEdge, Product } from '@/persistence/database';

export const DEMO_BOT_ID = 'demo-kitchen-bot';

export async function seedDemoData() {
  // Idempotentlik: agar bot allaqachon mavjud bo'lsa, hech narsa qilmaymiz
  const existing = await db.bots.get(DEMO_BOT_ID);
  if (existing) return;

  const bot: Bot = {
    id: DEMO_BOT_ID,
    workspaceId: 'default',
    name: 'Demo Kitchen Bot',
    description: "Fast food buyurtma boti — demo ma'lumot",
    status: 'ready_for_testing',
    defaultLanguage: 'uz',
    supportedLanguages: ['uz', 'ru', 'en'],
    currency: 'UZS',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const nodes: FlowNode[] = [
    { id: 'node-start', flowId: DEMO_BOT_ID, type: 'start',
      position: { x: 250, y: 50 }, data: {} },
    { id: 'node-welcome', flowId: DEMO_BOT_ID, type: 'text_message',
      position: { x: 250, y: 180 },
      data: { message: "Assalomu alaykum! Demo Kitchen botiga xush kelibsiz! 🍔",
              language: 'uz', waitForInput: false } },
    { id: 'node-catalog', flowId: DEMO_BOT_ID, type: 'catalog',
      position: { x: 250, y: 320 }, data: {} },
    { id: 'node-end', flowId: DEMO_BOT_ID, type: 'end_conversation',
      position: { x: 250, y: 460 }, data: {} },
  ];

  const edges: FlowEdge[] = [
    { id: 'edge-1', flowId: DEMO_BOT_ID, source: 'node-start', target: 'node-welcome' },
    { id: 'edge-2', flowId: DEMO_BOT_ID, source: 'node-welcome', target: 'node-catalog' },
    { id: 'edge-3', flowId: DEMO_BOT_ID, source: 'node-catalog', target: 'node-end' },
  ];

  const products: Product[] = [
    { id: 'p-burger-classic', workspaceId: 'default', categoryId: 'burgers',
      name: 'Klassik Burger', description: 'Mol go\'shti, pishloq, salat',
      sku: 'BRG-001', price: 3500000, currency: 'UZS', available: true, stockQuantity: 50 },
    { id: 'p-burger-cheese', workspaceId: 'default', categoryId: 'burgers',
      name: 'Chizburger', description: 'Ikki qatlam pishloq',
      sku: 'BRG-002', price: 4000000, currency: 'UZS', available: true, stockQuantity: 30 },
    { id: 'p-drink-cola', workspaceId: 'default', categoryId: 'drinks',
      name: 'Coca-Cola 0.5L', description: 'Sovuq ichimlik',
      sku: 'DRK-001', price: 1000000, currency: 'UZS', available: true, stockQuantity: 100 },
    { id: 'p-drink-fanta', workspaceId: 'default', categoryId: 'drinks',
      name: 'Fanta 0.5L', description: 'Apelsinli ichimlik',
      sku: 'DRK-002', price: 1000000, currency: 'UZS', available: true, stockQuantity: 80 },
  ];

  await db.transaction('rw', db.bots, db.flowNodes, db.flowEdges, db.products, async () => {
    await db.bots.put(bot); // put — add emas!
    await db.flowNodes.bulkPut(nodes);
    await db.flowEdges.bulkPut(edges);
    await db.products.bulkPut(products);
  });
}
