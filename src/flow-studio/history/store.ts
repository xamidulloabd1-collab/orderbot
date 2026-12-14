import { create } from 'zustand';
import type { Node, Edge } from '@xyflow/react';
import { db } from '@/persistence/database';

interface FlowState {
  nodes: Node[]; edges: Edge[];
  history: { nodes: Node[]; edges: Edge[] }[];
  historyIndex: number;
  currentFlowId: string | null;
  setFlowId: (id: string) => void;
  setNodes: (updater: (nodes: Node[]) => Node[]) => void;
  setEdges: (updater: (edges: Edge[]) => Edge[]) => void;
  undo: () => void; redo: () => void;
  saveToDb: () => Promise<void>;
}

const MAX_HISTORY = 50;

export const useFlowStore = create<FlowState>((set, get) => ({
  nodes: [], edges: [], history: [], historyIndex: -1, currentFlowId: null,
  setFlowId: (id) => set({ currentFlowId: id }),
  setNodes: (updater) => {
    const s = get();
    const newNodes = updater(s.nodes);
    const h = s.history.slice(0, s.historyIndex + 1);
    h.push({ nodes: newNodes, edges: s.edges });
    if (h.length > MAX_HISTORY) h.shift();
    set({ nodes: newNodes, history: h, historyIndex: h.length - 1 });
  },
  setEdges: (updater) => {
    const s = get();
    const newEdges = updater(s.edges);
    const h = s.history.slice(0, s.historyIndex + 1);
    h.push({ nodes: s.nodes, edges: newEdges });
    if (h.length > MAX_HISTORY) h.shift();
    set({ edges: newEdges, history: h, historyIndex: h.length - 1 });
  },
  undo: () => {
    const s = get();
    if (s.historyIndex > 0) {
      const p = s.history[s.historyIndex - 1];
      set({ nodes: p.nodes, edges: p.edges, historyIndex: s.historyIndex - 1 });
    }
  },
  redo: () => {
    const s = get();
    if (s.historyIndex < s.history.length - 1) {
      const n = s.history[s.historyIndex + 1];
      set({ nodes: n.nodes, edges: n.edges, historyIndex: s.historyIndex + 1 });
    }
  },
  saveToDb: async () => {
    const s = get();
    if (!s.currentFlowId) return;
    await db.transaction('rw', db.flowNodes, db.flowEdges, async () => {
      await db.flowNodes.where('flowId').equals(s.currentFlowId!).delete();
      await db.flowEdges.where('flowId').equals(s.currentFlowId!).delete();
      await db.flowNodes.bulkAdd(s.nodes.map(n => ({
        id: n.id, flowId: s.currentFlowId!,
        type: n.type || 'text_message',
        position: n.position,
        data: (n.data || {}) as Record<string, unknown>,
      })));
      await db.flowEdges.bulkAdd(s.edges.map(e => ({
        id: e.id, flowId: s.currentFlowId!,
        source: e.source, target: e.target,
        sourceHandle: e.sourceHandle ?? undefined,
        targetHandle: e.targetHandle ?? undefined,
      })));
    });
  },
}));
