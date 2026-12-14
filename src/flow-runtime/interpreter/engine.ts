import type { FlowNode, FlowEdge, Session, CartItem } from '@/persistence/database';
import { calculatePricing } from '@/commerce/pricing-engine/calculate';
import { validatePromo } from '@/persistence/repositories/promotions';

export interface ExecutionContext {
  session: Session;
  nodes: Map<string, FlowNode>;
  edges: FlowEdge[];
  variables: Record<string, unknown>;
  cart: CartItem[];
  history: { nodeId: string; timestamp: Date }[];
  stepCount: number;
  products?: Map<string, { id: string; name: string; price: number }>;
}

const MAX_STEPS = 200;

export type ExecutionResult =
  | { type: 'waiting_input'; nodeId: string; prompt: string }
  | { type: 'waiting_selection'; nodeId: string; options: { label: string; value: string }[] }
  | { type: 'completed'; nodeId: string }
  | { type: 'error'; nodeId: string; message: string }
  | { type: 'continue' };

export function executeFlow(startNodeId: string, context: ExecutionContext): ExecutionResult {
  let currentNodeId: string | null = startNodeId;

  while (currentNodeId && context.stepCount < MAX_STEPS) {
    context.stepCount++;
    const node = context.nodes.get(currentNodeId);
    if (!node) return { type: 'error', nodeId: currentNodeId, message: 'Node not found' };

    context.history.push({ nodeId: currentNodeId, timestamp: new Date() });
    const result = executeNode(node, context);
    if (result.type !== 'continue') return result;

    const nextId = findNextNode(node, context);
    if (!nextId) return { type: 'completed', nodeId: currentNodeId };
    currentNodeId = nextId;
  }

  if (context.stepCount >= MAX_STEPS) {
    return { type: 'error', nodeId: currentNodeId || '', message: 'Execution step limit exceeded' };
  }
  return { type: 'completed', nodeId: currentNodeId || '' };
}

function findNextNode(node: FlowNode, context: ExecutionContext): string | null {
  const outgoing = context.edges.filter(e => e.source === node.id);
  if (outgoing.length === 0) return null;

  if (node.type === 'condition') {
    const data = node.data as Record<string, unknown>;
    const matched = evaluateCondition(data, context.variables);
    const handle = matched ? 'true' : 'false';
    const branchEdge = outgoing.find(e => e.sourceHandle === handle);
    return branchEdge?.target ?? outgoing[0].target;
  }

  if (node.type === 'button_selection') {
    const chosen = context.variables.__last_selection as string | undefined;
    if (chosen) {
      const matchedEdge = outgoing.find(e => e.sourceHandle === chosen);
      if (matchedEdge) return matchedEdge.target;
    }
    return outgoing[0].target;
  }

  return outgoing[0].target;
}

function evaluateCondition(data: Record<string, unknown>, vars: Record<string, unknown>): boolean {
  const v = vars[String(data.variable)];
  const val = data.value;
  const op = data.operator as string;
  switch (op) {
    case 'equals': return v === val;
    case 'not_equals': return v !== val;
    case 'contains': return String(v ?? '').includes(String(val));
    case 'greater_than': return Number(v) > Number(val);
    case 'less_than': return Number(v) < Number(val);
    case 'exists': return v !== undefined && v !== null;
    default: return false;
  }
}

function executeNode(node: FlowNode, context: ExecutionContext): ExecutionResult {
  const data = node.data as Record<string, unknown>;

  switch (node.type) {
    case 'start':
    case 'menu_message':
    case 'variable_assignment':
    case 'local_notification':
      return { type: 'continue' };

    case 'text_message':
    case 'image_message':
      if (data.waitForInput) {
        return { type: 'waiting_input', nodeId: node.id, prompt: String(data.message || data.caption || '') };
      }
      return { type: 'continue' };

    case 'button_selection':
      return {
        type: 'waiting_selection', nodeId: node.id,
        options: (data.buttons as { label: string; value: string }[]) || [],
      };

    case 'condition':
      return { type: 'continue' };

    case 'catalog':
    case 'category_selection':
    case 'product_details': {
      const products = Array.from(context.products?.values() || []);
      const options = products.map(p => ({ label: p.name, value: p.id }));
      if (options.length === 0) return { type: 'error', nodeId: node.id, message: 'Katalog bo\'sh' };
      return { type: 'waiting_selection', nodeId: node.id, options };
    }

    case 'add_to_cart': {
      const pid = String(data.productId || context.variables.__last_selection || '');
      const product = context.products?.get(pid);
      const quantity = Number(data.quantity || 1);
      const existing = context.cart.find(c => c.productId === pid && c.variantId === data.variantId);
      if (existing) existing.quantity += quantity;
      else context.cart.push({
        productId: pid,
        productName: product?.name || String(data.productName || ''),
        variantId: data.variantId as string | undefined,
        variantLabel: data.variantLabel as string | undefined,
        addons: (data.addons as CartItem['addons']) || [],
        quantity,
        unitPrice: product?.price || Number(data.unitPrice || 0),
      });
      return { type: 'continue' };
    }

    case 'remove_from_cart': {
      const pid = String(data.productId || context.variables.__last_selection || '');
      context.cart = context.cart.filter(c => c.productId !== pid);
      return { type: 'continue' };
    }

    case 'cart_summary': {
      const pricing = calculatePricing({
        items: context.cart.map(c => ({
          unitPrice: c.unitPrice, quantity: c.quantity,
          addons: c.addons.map(a => ({ price: a.price })),
        })),
      });
      return {
        type: 'waiting_input', nodeId: node.id,
        prompt: `🛒 Savat: ${context.cart.length} pozitsiya, jami ${(pricing.subtotal / 100).toLocaleString()} UZS`,
      };
    }

    case 'customer_input':
      return { type: 'waiting_input', nodeId: node.id, prompt: String(data.prompt || 'Ma\'lumot kiriting') };

    case 'delivery_selection':
    case 'pickup_selection':
      return {
        type: 'waiting_selection', nodeId: node.id,
        options: [
          { label: '🚚 Yetkazish', value: 'delivery' },
          { label: '🏪 Olib ketish', value: 'pickup' },
        ],
      };

    case 'promo_validation':
      return { type: 'waiting_input', nodeId: node.id, prompt: '🎟️ Promo kodni kiriting (yoki "yo\'q" deb yozing)' };

    case 'payment_method':
      return {
        type: 'waiting_selection', nodeId: node.id,
        options: [
          { label: '💵 Naqd', value: 'cash' },
          { label: '💳 Karta', value: 'card' },
          { label: '🏦 Bank o\'tkazmasi', value: 'bank' },
        ],
      };

    case 'order_confirmation':
      return {
        type: 'waiting_selection', nodeId: node.id,
        options: [
          { label: '✅ Ha, tasdiqlash', value: 'confirm' },
          { label: '❌ Yo\'q', value: 'cancel' },
        ],
      };

    case 'create_order':
    case 'end_conversation':
      return { type: 'completed', nodeId: node.id };

    case 'operator_handoff':
      return {
        type: 'waiting_input', nodeId: node.id,
        prompt: '👨‍💼 Operator bilan bog\'lanish — savolingizni yozing',
      };

    default:
      return { type: 'error', nodeId: node.id, message: `Unsupported node type: ${node.type}` };
  }
}
