'use client';

import { useFlowStore } from '@/flow-studio/history/store';

export function NodeInspector() {
  const { nodes, setNodes } = useFlowStore();
  const selected = nodes.find(n => (n as any).selected);

  if (!selected) {
    return (
      <div className="p-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
        Node tanlang — xususiyatlari shu yerda ko'rinadi.
      </div>
    );
  }

  const selectedId = selected.id;

  function updateData(patch: Record<string, unknown>) {
    setNodes(nodes => nodes.map(n =>
      n.id === selectedId ? { ...n, data: { ...n.data, ...patch } } : n
    ));
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <div className="text-xs font-mono mb-1" style={{ color: 'var(--text-secondary)' }}>NODE</div>
        <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{selected.type}</div>
        <div className="text-xs font-mono mt-1" style={{ color: 'var(--text-secondary)' }}>{selected.id}</div>
      </div>

      {selected.type === 'text_message' && (
        <TextMessageInspector data={selected.data as any} onChange={updateData} />
      )}
      {selected.type === 'button_selection' && (
        <ButtonSelectionInspector data={selected.data as any} onChange={updateData} />
      )}
      {selected.type === 'condition' && (
        <ConditionInspector data={selected.data as any} onChange={updateData} />
      )}
      {selected.type === 'variable_assignment' && (
        <VariableAssignmentInspector data={selected.data as any} onChange={updateData} />
      )}
      {selected.type === 'start' && (
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Start node — suhbat shu yerdan boshlanadi.
        </div>
      )}
      {selected.type === 'end_conversation' && (
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          End node — suhbat shu yerda yakunlanadi.
        </div>
      )}
    </div>
  );
}

function TextMessageInspector({
  data, onChange,
}: { data: { message?: string; waitForInput?: boolean; language?: string };
     onChange: (patch: Record<string, unknown>) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Xabar matni</label>
        <textarea value={data.message || ''} onChange={e => onChange({ message: e.target.value })}
          rows={4} className="w-full border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
          placeholder="Bot yuboradigan xabar..." />
      </div>
      <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
        <input type="checkbox" checked={Boolean(data.waitForInput)}
          onChange={e => onChange({ waitForInput: e.target.checked })} />
        Foydalanuvchi javobini kutish
      </label>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Til</label>
        <select value={data.language || 'uz'} onChange={e => onChange({ language: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
          <option value="uz">O'zbek</option>
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </select>
      </div>
    </>
  );
}

function ButtonSelectionInspector({
  data, onChange,
}: { data: { buttons?: { label: string; value: string }[] };
     onChange: (patch: Record<string, unknown>) => void }) {
  const buttons = data.buttons || [];
  function updateButton(i: number, patch: Partial<{ label: string; value: string }>) {
    onChange({ buttons: buttons.map((b, idx) => idx === i ? { ...b, ...patch } : b) });
  }
  function addButton() {
    onChange({ buttons: [...buttons, { label: 'Yangi tugma', value: `btn_${buttons.length + 1}` }] });
  }
  function removeButton(i: number) {
    onChange({ buttons: buttons.filter((_, idx) => idx !== i) });
  }
  return (
    <>
      <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>Tugmalar</div>
      <div className="space-y-2">
        {buttons.map((b, i) => (
          <div key={i} className="border rounded-lg p-2 space-y-1"
            style={{ borderColor: 'var(--border-color)' }}>
            <input value={b.label} onChange={e => updateButton(i, { label: e.target.value })}
              className="w-full border rounded px-2 py-1 text-sm"
              style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
              placeholder="Tugma yozuvi" />
            <div className="flex gap-1">
              <input value={b.value} onChange={e => updateButton(i, { value: e.target.value })}
                className="flex-1 border rounded px-2 py-1 text-xs font-mono"
                style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
                placeholder="qiymat" />
              <button onClick={() => removeButton(i)} className="text-xs text-red-600 px-2">✕</button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addButton} className="w-full border rounded-lg px-3 py-1.5 text-sm"
        style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
        + Tugma qo'shish
      </button>
    </>
  );
}

function ConditionInspector({
  data, onChange,
}: { data: { variable?: string; operator?: string; value?: string };
     onChange: (patch: Record<string, unknown>) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
          O'zgaruvchi nomi
        </label>
        <input value={data.variable || ''} onChange={e => onChange({ variable: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm font-mono"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
          placeholder="masalan: cart_total" />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
          Taqqoslash
        </label>
        <select value={data.operator || 'equals'} onChange={e => onChange({ operator: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}>
          <option value="equals">teng (==)</option>
          <option value="not_equals">teng emas (!=)</option>
          <option value="contains">o'z ichiga oladi</option>
          <option value="greater_than">&gt;</option>
          <option value="less_than">&lt;</option>
          <option value="exists">mavjud</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
          Qiymat
        </label>
        <input value={data.value || ''} onChange={e => onChange({ value: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
          placeholder="masalan: 50000" />
      </div>
      <div className="text-xs p-2 rounded" style={{ background: '#FEF3C7', color: '#78350F' }}>
        ✓ Ha — yuqori chiqish, ✗ Yo'q — pastki chiqish. Edge ulashda tegishli handle'ni tanlang.
      </div>
    </>
  );
}

function VariableAssignmentInspector({
  data, onChange,
}: { data: { variableName?: string; value?: string };
     onChange: (patch: Record<string, unknown>) => void }) {
  return (
    <>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
          O'zgaruvchi nomi
        </label>
        <input value={data.variableName || ''} onChange={e => onChange({ variableName: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm font-mono"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
          placeholder="masalan: user_name" />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
          Qiymat
        </label>
        <input value={data.value || ''} onChange={e => onChange({ value: e.target.value })}
          className="w-full border rounded-lg px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--surface)', color: 'var(--text-primary)' }}
          placeholder="qiymat" />
      </div>
    </>
  );
}
