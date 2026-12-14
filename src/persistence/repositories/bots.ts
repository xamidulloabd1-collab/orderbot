import { db, type Bot, type FlowNode, type FlowEdge } from '@/persistence/database';

export async function listBots(workspaceId = 'default'): Promise<Bot[]> {
  return db.bots.where('workspaceId').equals(workspaceId).toArray();
}

export async function getBot(id: string): Promise<Bot | undefined> {
  return db.bots.get(id);
}

export async function createBot(input: {
  name: string; description: string;
  defaultLanguage: string; currency: string; workspaceId?: string;
}): Promise<Bot> {
  const botId = crypto.randomUUID();
  const now = new Date();

  const bot: Bot = {
    id: botId,
    workspaceId: input.workspaceId || 'default',
    name: input.name,
    description: input.description,
    status: 'draft',
    defaultLanguage: input.defaultLanguage,
    supportedLanguages: ['uz', 'ru', 'en'],
    currency: input.currency,
    createdAt: now,
    updatedAt: now,
  };

  const startNode: FlowNode = {
    id: `${botId}-start`,
    flowId: botId,
    type: 'start',
    position: { x: 250, y: 80 },
    data: {},
  };
  const endNode: FlowNode = {
    id: `${botId}-end`,
    flowId: botId,
    type: 'end_conversation',
    position: { x: 250, y: 300 },
    data: {},
  };
  const edge: FlowEdge = {
    id: `${botId}-e1`,
    flowId: botId,
    source: startNode.id,
    target: endNode.id,
  };

  await db.transaction('rw', db.bots, db.flowNodes, db.flowEdges, async () => {
    await db.bots.put(bot);          // put — idempotent
    await db.flowNodes.bulkPut([startNode, endNode]);
    await db.flowEdges.put(edge);
  });

  return bot;
}

export async function updateBot(id: string, patch: Partial<Bot>): Promise<void> {
  await db.bots.update(id, { ...patch, updatedAt: new Date() });
}

export async function duplicateBot(id: string): Promise<Bot | undefined> {
  const original = await db.bots.get(id);
  if (!original) return undefined;

  const newBotId = crypto.randomUUID();
  const now = new Date();

  const copy: Bot = {
    ...original,
    id: newBotId,
    name: `${original.name} (nusxa)`,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  };

  const nodes = await db.flowNodes.where('flowId').equals(original.id).toArray();
  const edges = await db.flowEdges.where('flowId').equals(original.id).toArray();

  const newNodes = nodes.map((n, i) => ({
    ...n,
    id: `${newBotId}-${i}`,
    flowId: newBotId,
  }));
  const idMap = new Map(nodes.map((n, i) => [n.id, newNodes[i].id]));
  const newEdges = edges.map((e, i) => ({
    ...e,
    id: `${newBotId}-e${i}`,
    flowId: newBotId,
    source: idMap.get(e.source) || e.source,
    target: idMap.get(e.target) || e.target,
  }));

  await db.transaction('rw', db.bots, db.flowNodes, db.flowEdges, async () => {
    await db.bots.put(copy);
    await db.flowNodes.bulkPut(newNodes);
    await db.flowEdges.bulkPut(newEdges);
  });

  return copy;
}

export async function archiveBot(id: string): Promise<void> {
  await db.bots.update(id, { status: 'archived', updatedAt: new Date() });
}

export async function restoreBot(id: string): Promise<void> {
  await db.bots.update(id, { status: 'ready_for_testing', updatedAt: new Date() });
}

export async function deleteBot(id: string): Promise<void> {
  const nodes = await db.flowNodes.where('flowId').equals(id).toArray();
  const edges = await db.flowEdges.where('flowId').equals(id).toArray();

  await db.transaction('rw', db.bots, db.flowNodes, db.flowEdges, async () => {
    await db.bots.delete(id);
    await db.flowNodes.bulkDelete(nodes.map(n => n.id));
    await db.flowEdges.bulkDelete(edges.map(e => e.id));
  });
}
