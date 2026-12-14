'use client';

import { useFlowStore } from '@/flow-studio/history/store';
import type { Node } from '@xyflow/react';

const NODE_PRESETS: { type: string; label: string; icon: string; defaultData: Record<string, unknown> }[] = [
  { type: 'start', label: 'Start', icon: '▶️', defaultData: {} },
  { type: 'text_message', label: 'Xabar', icon: '💬', defaultData: { message: 'Yangi xabar', waitForInput: false, language: 'uz' } },
  { type: 'image_message', label: 'Rasm', icon: '🖼️', defaultData: { caption: 'Rasm', imageUrl: '' } },
  { type: 'menu_message', label: 'Menyu', icon: '📋', defaultData: { title: 'Menyu' } },
  { type: 'button_selection', label: 'Tugmalar', icon: '🔘', defaultData: { buttons: [{ label: 'Ha', value: 'yes' }, { label: "Yo'q", value: 'no' }] } },
  { type: 'catalog', label: 'Katalog', icon: '📦', defaultData: {} },
  { type: 'category_selection', label: 'Kategoriya', icon: '📂', defaultData: { categories: [] } },
  { type: 'product_details', label: 'Mahsulot', icon: '🔍', defaultData: {} },
  { type: 'add_to_cart', label: 'Savatga +', icon: '➕', defaultData: {} },
  { type: 'remove_from_cart', label: 'Savatdan -', icon: '➖', defaultData: {} },
  { type: 'cart_summary', label: 'Savat', icon: '🛒', defaultData: {} },
  { type: 'customer_input', label: 'Mijoz', icon: '👤', defaultData: { prompt: 'Ismingizni kiriting' } },
  { type: 'delivery_selection', label: 'Yetkazish', icon: '🚚', defaultData: {} },
  { type: 'pickup_selection', label: 'Olib ketish', icon: '🏪', defaultData: {} },
  { type: 'condition', label: 'Shart', icon: '🔀', defaultData: { variable: '', operator: 'equals', value: '' } },
  { type: 'variable_assignment', label: "O'zgaruvchi", icon: '📝', defaultData: { variableName: '', value: '' } },
  { type: 'promo_validation', label: 'Promo', icon: '🎟️', defaultData: {} },
  { type: 'payment_method', label: "To'lov", icon: '💳', defaultData: {} },
  { type: 'order_confirmation', label: 'Tasdiq', icon: '✅', defaultData: {} },
  { type: 'create_order', label: 'Buyurtma', icon: '🧾', defaultData: {} },
  { type: 'local_notification', label: 'Xabar', icon: '🔔', defaultData: { message: 'Mahalliy xabar' } },
  { type: 'operator_handoff', label: 'Operator', icon: '👨‍💼', defaultData: {} },
  { type: 'end_conversation', label: 'Yakun', icon: '⏹️', defaultData: {} },
];

export function NodeToolbar() {
  const { setNodes } = useFlowStore();

  function addNode(preset: typeof NODE_PRESETS[number]) {
    const newNode: Node = {
      id: crypto.randomUUID(),
      type: preset.type,
      position: { x: 100 + Math.random() * 400, y: 100 + Math.random() * 300 },
      data: { ...preset.defaultData },
    };
    setNodes(prev => [...prev, newNode]);
  }

  return (
    <div className="flex gap-2 p-2 border-b flex-wrap overflow-x-auto"
      style={{ borderColor: 'var(--border-color)', background: 'var(--surface)' }}>
      <span className="text-xs self-center mr-2" style={{ color: 'var(--text-secondary)' }}>Qo'shish:</span>
      {NODE_PRESETS.map(preset => (
        <button key={preset.type} onClick={() => addNode(preset)}
          className="px-2 py-1 rounded text-xs border hover:bg-sky-50 dark:hover:bg-sky-900/30 whitespace-nowrap"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
          {preset.icon} {preset.label}
        </button>
      ))}
    </div>
  );
}
