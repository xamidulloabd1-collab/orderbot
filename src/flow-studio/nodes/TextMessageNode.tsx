'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';

type TextMessageData = {
  message: string; language: string; waitForInput: boolean;
};
type TextMessageNode = Node<TextMessageData, 'text_message'>;

function TextMessageNodeView({ data, selected }: NodeProps<TextMessageNode>) {
  return (
    <div className={`rounded-lg border-2 bg-white p-3 shadow-sm min-w-[180px] ${
      selected ? 'border-sky-500' : 'border-slate-200'}`}>
      <Handle type="target" position={Position.Top} />
      <div className="text-xs font-mono text-slate-500 mb-1">TEXT MESSAGE</div>
      <div className="text-sm text-slate-800 line-clamp-2">
        {data.message || 'Configure message...'}
      </div>
      {data.waitForInput && (
        <div className="mt-1 text-xs text-mint-600">⏳ Waits for input</div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
export const TextMessageNodeComponent = memo(TextMessageNodeView);
