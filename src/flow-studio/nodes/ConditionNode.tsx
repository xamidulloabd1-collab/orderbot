'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';

type ConditionData = {
  variable?: string;
  operator?: string;
  value?: string;
};

type ConditionNode = Node<ConditionData, 'condition'>;

function ConditionNodeView({ data, selected }: NodeProps<ConditionNode>) {
  return (
    <div className={`rounded-lg border-2 p-3 shadow-sm min-w-[200px] ${
      selected ? 'border-amber-500' : 'border-amber-300'}`}
      style={{ background: '#FFFBEB' }}>
      <Handle type="target" position={Position.Top} />
      <div className="text-xs font-mono mb-1" style={{ color: '#92400E' }}>CONDITION</div>
      <div className="text-sm font-mono" style={{ color: '#78350F' }}>
        {data.variable || '?'} {data.operator || '=='} {data.value || '?'}
      </div>

      {/* True va False chiqishlar */}
      <div className="flex justify-between mt-3 text-xs">
        <div className="flex flex-col items-center">
          <span className="px-1 rounded" style={{ background: '#D1FAE5', color: '#065F46' }}>✓ Ha</span>
          <Handle
            type="source"
            position={Position.Bottom}
            id="true"
            style={{ position: 'relative', marginTop: 4, transform: 'none' }}
          />
        </div>
        <div className="flex flex-col items-center">
          <span className="px-1 rounded" style={{ background: '#FEE2E2', color: '#991B1B' }}>✗ Yo'q</span>
          <Handle
            type="source"
            position={Position.Bottom}
            id="false"
            style={{ position: 'relative', marginTop: 4, transform: 'none' }}
          />
        </div>
      </div>
    </div>
  );
}
export const ConditionNodeComponent = memo(ConditionNodeView);
