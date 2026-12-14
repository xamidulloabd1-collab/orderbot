'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

export const StartNodeComponent = memo(function StartNode({ selected }: NodeProps) {
  return (
    <div className={`rounded-lg border-2 p-3 shadow-sm min-w-[180px] ${
      selected ? 'border-sky-500' : 'border-slate-200'}`}
      style={{ background: '#DBEAFE' }}>
      <div className="text-xs font-mono mb-1 opacity-70">START</div>
      <div className="text-sm font-medium">▶️ Boshlash</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
});
