'use client';
import { useState, useEffect } from 'react';
import { db } from '@/persistence/database';
import { executeFlow, type ExecutionContext } from '@/flow-runtime/interpreter/engine';
import { createOrderFromCart } from '@/persistence/repositories/orders';
import { validatePromo } from '@/persistence/repositories/promotions';

interface Message {
  id: string; role: 'bot' | 'user'; text: string;
  buttons?: { label: string; value: string }[];
}

export function Simulator({ botId }: { botId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId] = useState(() => crypto.randomUUID());
  const [ctx, setCtx] = useState<ExecutionContext | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  useEffect(() => {
    async function init() {
      const nodes = await db.flowNodes.where('flowId').equals(botId).toArray();
      const edges = await db.flowEdges.where('flowId').equals(botId).toArray();
      const products = await db.products.toArray();

      if (nodes.length === 0) {
        setMessages([{ id: crypto.randomUUID(), role: 'bot', text: '⚠️ Bu bot uchun flow hali yaratilmagan.' }]);
        return;
      }

      const startNode = nodes.find(n => n.type === 'start');
      if (!startNode) {
        setMessages([{ id: crypto.randomUUID(), role: 'bot', text: '⚠️ Start node topilmadi.' }]);
        return;
      }

      const executionCtx: ExecutionContext = {
        session: {
          id: sessionId, botId, flowVersionId: 'v1',
          state: 'running', variables: {}, cart: [], createdAt: new Date(),
        },
        nodes: new Map(nodes.map(n => [n.id, n])),
        edges, variables: {}, cart: [], history: [], stepCount: 0,
        products: new Map(products.map(p => [p.id, { id: p.id, name: p.name, price: p.price }])),
      };

      setCtx(executionCtx);
      await db.sessions.put(executionCtx.session);

      const result = executeFlow(startNode.id, executionCtx);
      renderResult(result, executionCtx);
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [botId]);

  async function persistSession(executionCtx: ExecutionContext) {
    await db.sessions.put({
      ...executionCtx.session,
      variables: executionCtx.variables,
      cart: executionCtx.cart,
    });
  }

  function renderResult(result: ReturnType<typeof executeFlow>, executionCtx: ExecutionContext) {
    if (result.type === 'waiting_input') {
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'bot', text: result.prompt }]);
      return;
    }
    if (result.type === 'waiting_selection') {
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(), role: 'bot', text: 'Tanlang:', buttons: result.options,
      }]);
      return;
    }
    if (result.type === 'completed') {
      const lastHistory = executionCtx.history[executionCtx.history.length - 1];
      const lastNode = lastHistory ? executionCtx.nodes.get(lastHistory.nodeId) : null;

      if (lastNode?.type === 'create_order' && executionCtx.cart.length > 0) {
        createOrderFromCart({
          botId, sessionId,
          cart: executionCtx.cart,
          paymentMethod: 'cash_on_delivery',
          discountPercent: discountPercent || undefined,
          promoCode: appliedPromo || undefined,
        }).then(order => {
          setMessages(prev => [...prev, {
            id: crypto.randomUUID(), role: 'bot',
            text: `✅ Buyurtma #${order.orderNumber} yaratildi!\nJami: ${(order.total / 100).toLocaleString()} UZS${appliedPromo ? `\nPromo: ${appliedPromo}` : ''}`,
          }]);
          persistSession({ ...executionCtx, session: { ...executionCtx.session, state: 'completed' } });
        });
      } else {
        setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'bot', text: '✅ Suhbat yakunlandi.' }]);
        persistSession({ ...executionCtx, session: { ...executionCtx.session, state: 'completed' } });
      }
      return;
    }
    if (result.type === 'error') {
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(), role: 'bot', text: `⚠️ Xatolik: ${result.message}`,
      }]);
    }
  }

  async function handleSend(text: string, value?: string) {
    if (!text.trim() && !value) return;
    setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'user', text }]);
    setInput('');

    // Promo kod tekshiruvi
    if (!value && /^[A-Z0-9_-]{3,20}$/i.test(text.trim())) {
      const subtotal = ctx?.cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0) || 0;
      const v = await validatePromo(text.trim(), subtotal);
      if (v.valid) {
        setAppliedPromo(text.trim().toUpperCase());
        setDiscountPercent(v.discount > 0 && subtotal > 0 ? (v.discount / subtotal) * 100 : 0);
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(), role: 'bot',
          text: `✅ Promo kod qabul qilindi: ${text.trim().toUpperCase()}`,
        }]);
        return;
      } else if (v.reason?.includes('topilmadi')) {
        // Promo emas — oddiy xabar sifatida davom etamiz
      }
    }

    if (!ctx) return;
    const updatedCtx: ExecutionContext = {
      ...ctx,
      variables: { ...ctx.variables, __last_selection: value || text },
    };
    setCtx(updatedCtx);

    const lastHistory = updatedCtx.history[updatedCtx.history.length - 1];
    const lastNode = lastHistory ? updatedCtx.nodes.get(lastHistory.nodeId) : null;
    if (!lastNode) return;

    const outgoing = updatedCtx.edges.filter(e => e.source === lastNode.id);
    const chosenEdge = value
      ? outgoing.find(e => e.sourceHandle === value) || outgoing[0]
      : outgoing[0];
    if (!chosenEdge) {
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'bot', text: '✅ Suhbat yakunlandi.' }]);
      return;
    }

    const nextResult = executeFlow(chosenEdge.target, { ...updatedCtx, stepCount: 0 });
    renderResult(nextResult, updatedCtx);
  }

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--canvas-bg)' }}>
      <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 text-xs px-3 py-1 text-center">
        MAHALLIY SIMULYATSIYA — Telegram bilan bog'lanmagan
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-line ${
            m.role === 'bot'
              ? 'bg-white dark:bg-slate-800 self-start rounded-tl-sm'
              : 'bg-sky-500 text-white self-end rounded-tr-sm'}`}>
            {m.text}
            {m.buttons && (
              <div className="mt-2 space-y-1">
                {m.buttons.map(b => (
                  <button key={b.value} onClick={() => handleSend(b.label, b.value)}
                    className="block w-full text-left text-sm text-sky-600 bg-sky-50 dark:bg-sky-900/30 rounded px-2 py-1">
                    {b.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="p-3 bg-white dark:bg-slate-800 border-t flex gap-2"
        style={{ borderColor: 'var(--border-color)' }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend(input)}
          className="flex-1 rounded-full border px-4 py-2 text-sm dark:bg-slate-700 dark:text-white"
          placeholder="Xabar yozing yoki promo kod..." />
        <button onClick={() => handleSend(input)}
          className="bg-sky-500 text-white rounded-full px-4 py-2 text-sm">
          Yuborish
        </button>
      </div>
    </div>
  );
}
