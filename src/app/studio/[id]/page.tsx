'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { FlowCanvas } from '@/flow-studio/canvas/FlowCanvas';
import { NodeToolbar } from '@/flow-studio/toolbar/NodeToolbar';
import { NodeInspector } from '@/flow-studio/inspector/NodeInspector';
import { Simulator } from '@/conversation/simulator/Simulator';
import { db } from '@/persistence/database';
import { useFlowStore } from '@/flow-studio/history/store';
import { listVersions, saveVersion, restoreVersion } from '@/persistence/repositories/flowVersions';
import type { FlowVersion } from '@/persistence/database';

export default function StudioPage() {
  const params = useParams();
  const botId = params.id as string;
  const { setNodes, setEdges, setFlowId, saveToDb } = useFlowStore();
  const [versions, setVersions] = useState<FlowVersion[]>([]);
  const [showVersions, setShowVersions] = useState(false);

  async function loadVersions() {
    const v = await listVersions(botId);
    setVersions(v);
  }

  useEffect(() => {
    async function load() {
      setFlowId(botId);
      const nodes = await db.flowNodes.where('flowId').equals(botId).toArray();
      const edges = await db.flowEdges.where('flowId').equals(botId).toArray();
      if (nodes.length > 0) {
        setNodes(() => nodes.map((n) => ({
          id: n.id, type: n.type, position: n.position, data: n.data,
        })));
        setEdges(() => edges.map((e) => ({
          id: e.id, source: e.source, target: e.target,
          sourceHandle: e.sourceHandle, targetHandle: e.targetHandle,
        })));
      }
      await loadVersions();
    }
    load();
  }, [botId, setNodes, setEdges, setFlowId]);

  async function handleSave() {
    await saveToDb();
    alert('Flow saqlandi ✅');
  }

  async function handleSaveVersion() {
    await saveToDb();
    await saveVersion(botId, 'Qo\'lda saqlangan versiya');
    await loadVersions();
    alert('Versiya yaratildi ✅');
  }

  async function handleRestore(versionId: string) {
    if (!confirm('Bu versiyani tiklashni tasdiqlaysizmi? Joriy o\'zgarishlar yo\'qoladi.')) return;
    await restoreVersion(versionId);
    // Qayta yuklash
    const nodes = await db.flowNodes.where('flowId').equals(botId).toArray();
    const edges = await db.flowEdges.where('flowId').equals(botId).toArray();
    setNodes(() => nodes.map((n) => ({
      id: n.id, type: n.type, position: n.position, data: n.data,
    })));
    setEdges(() => edges.map((e) => ({
      id: e.id, source: e.source, target: e.target,
      sourceHandle: e.sourceHandle, targetHandle: e.targetHandle,
    })));
    setShowVersions(false);
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 border-b flex-wrap gap-2"
        style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
        <NodeToolbar />
        <div className="flex gap-2">
          <button onClick={handleSaveVersion}
            className="border px-4 py-1.5 rounded-lg text-sm font-medium"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            📚 Versiya yaratish
          </button>
          <button onClick={() => setShowVersions(!showVersions)}
            className="border px-4 py-1.5 rounded-lg text-sm font-medium"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            📜 Tarix ({versions.length})
          </button>
          <button onClick={handleSave}
            className="bg-sky-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-sky-600">
            💾 Saqlash
          </button>
        </div>
      </div>

      {showVersions && (
        <div className="p-4 border-b"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Versiyalar tarixi</h3>
          {versions.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Versiyalar yo'q.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {versions.map(v => (
                <div key={v.id} className="flex justify-between items-center text-sm p-2 rounded border"
                  style={{ borderColor: 'var(--border-color)' }}>
                  <div style={{ color: 'var(--text-primary)' }}>
                    <span className="font-mono">v{v.version}</span>
                    <span className="ml-2" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(v.createdAt).toLocaleString()}
                    </span>
                    {v.note && <span className="ml-2" style={{ color: 'var(--text-secondary)' }}>— {v.note}</span>}
                  </div>
                  <button onClick={() => handleRestore(v.id)}
                    className="text-xs px-2 py-1 border rounded"
                    style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                    Tiklash
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1">
          <FlowCanvas />
        </div>
        <div className="w-80 border-l overflow-y-auto"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
          <NodeInspector />
        </div>
        <div className="w-80 border-l" style={{ borderColor: 'var(--border-color)' }}>
          <Simulator botId={botId} />
        </div>
      </div>
    </div>
  );
}
