'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

export const EndNodeComponent = memo(function EndNode({ selected }: NodeProps) {
  return (
    <div className={`rounded-lg border-2 p-3 shadow-sm min-w-[180px] ${
      selected ? 'border-sky-500' : 'border-slate-200'}`}
      style={{ background: '#FEE2E2' }}>
      <Handle type="target" position={Position.Top} />
      <div className="text-xs font-mono mb-1 opacity-70">END</div>
      <div className="text-sm font-medium">⏹️ Yakun</div>
    </div>
  );
});
