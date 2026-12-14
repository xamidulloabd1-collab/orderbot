import { db, type FlowVersion } from '@/persistence/database';

export async function listVersions(flowId: string): Promise<FlowVersion[]> {
  return db.flowVersions.where('flowId').equals(flowId).reverse().sortBy('version');
}

export async function getLatestVersion(flowId: string): Promise<FlowVersion | undefined> {
  const all = await listVersions(flowId);
  return all[0];
}

export async function saveVersion(flowId: string, note?: string): Promise<FlowVersion> {
  const nodes = await db.flowNodes.where('flowId').equals(flowId).toArray();
  const edges = await db.flowEdges.where('flowId').equals(flowId).toArray();
  const existing = await listVersions(flowId);
  const nextVersion = (existing[0]?.version || 0) + 1;

  const version: FlowVersion = {
    id: crypto.randomUUID(),
    flowId,
    version: nextVersion,
    nodes,
    edges,
    createdAt: new Date(),
    note,
  };

  await db.flowVersions.add(version);
  return version;
}

export async function restoreVersion(versionId: string): Promise<void> {
  const version = await db.flowVersions.get(versionId);
  if (!version) throw new Error('Versiya topilmadi');

  await db.transaction('rw', db.flowNodes, db.flowEdges, async () => {
    await db.flowNodes.where('flowId').equals(version.flowId).delete();
    await db.flowEdges.where('flowId').equals(version.flowId).delete();
    await db.flowNodes.bulkAdd(version.nodes);
    await db.flowEdges.bulkAdd(version.edges);
  });
}
