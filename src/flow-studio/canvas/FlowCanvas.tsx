'use client';
import { useCallback } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  addEdge,
  type OnConnect, type OnNodesChange, type OnEdgesChange,
  type OnSelectionChangeParams,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useFlowStore } from '@/flow-studio/history/store';
import { nodeTypes } from '@/flow-studio/nodes';

export function FlowCanvas() {
  const { nodes, edges, setNodes, setEdges } = useFlowStore();

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => changes.applyTo(nds)),
    [setNodes]
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => changes.applyTo(eds)),
    [setEdges]
  );

  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  );

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodes }: OnSelectionChangeParams) => {
      setNodes(nds => nds.map(n => ({
        ...n,
        selected: selectedNodes.some(sn => sn.id === n.id),
      })));
    },
    [setNodes]
  );

  return (
    <div className="h-full w-full" style={{ background: 'var(--canvas-bg)' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
      >
        <Background gap={16} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
