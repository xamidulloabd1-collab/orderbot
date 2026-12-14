'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';

function SimpleNode({
  label, color, children, selected,
}: {
  label: string; color: string; children: React.ReactNode; selected: boolean;
}) {
  return (
    <div className={`rounded-lg border-2 p-3 shadow-sm min-w-[180px] ${
      selected ? 'border-sky-500' : 'border-slate-200'}`}
      style={{ background: color }}>
      <Handle type="target" position={Position.Top} />
      <div className="text-xs font-mono mb-1 opacity-70">{label}</div>
      {children}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export const ImageMessageNodeComponent = memo(function ImageMessageNode({ data, selected }: NodeProps<Node<{ imageUrl?: string; caption?: string }>>) {
  return (
    <SimpleNode label="IMAGE" color="#F3E8FF" selected={selected}>
      <div className="text-sm">{data.caption || 'Rasm yuborish'}</div>
      {data.imageUrl && <div className="text-xs opacity-70 truncate">{data.imageUrl}</div>}
    </SimpleNode>
  );
});

export const MenuMessageNodeComponent = memo(function MenuMessageNode({ data, selected }: NodeProps<Node<{ title?: string }>>) {
  return (
    <SimpleNode label="MENU" color="#E0F2FE" selected={selected}>
      <div className="text-sm">📋 {data.title || 'Menyu'}</div>
    </SimpleNode>
  );
});

export const CategorySelectionNodeComponent = memo(function CategorySelectionNode({ data, selected }: NodeProps<Node<{ categories?: string[] }>>) {
  return (
    <SimpleNode label="CATEGORY" color="#DCFCE7" selected={selected}>
      <div className="text-sm">📂 {(data.categories || []).length} ta kategoriya</div>
    </SimpleNode>
  );
});

export const ProductDetailsNodeComponent = memo(function ProductDetailsNode({ data, selected }: NodeProps<Node<{ productId?: string }>>) {
  return (
    <SimpleNode label="PRODUCT DETAILS" color="#DCFCE7" selected={selected}>
      <div className="text-sm">🔍 Mahsulot tafsiloti</div>
    </SimpleNode>
  );
});

export const RemoveFromCartNodeComponent = memo(function RemoveFromCartNode({ data, selected }: NodeProps<Node<{ productId?: string }>>) {
  return (
    <SimpleNode label="REMOVE FROM CART" color="#FEE2E2" selected={selected}>
      <div className="text-sm">➖ Savatdan olib tashlash</div>
    </SimpleNode>
  );
});

export const CartSummaryNodeComponent = memo(function CartSummaryNode({ selected }: NodeProps) {
  return (
    <SimpleNode label="CART SUMMARY" color="#FEF3C7" selected={selected}>
      <div className="text-sm">🛒 Savat holati</div>
    </SimpleNode>
  );
});

export const CustomerInputNodeComponent = memo(function CustomerInputNode({ data, selected }: NodeProps<Node<{ prompt?: string; variableName?: string }>>) {
  return (
    <SimpleNode label="CUSTOMER INPUT" color="#E0E7FF" selected={selected}>
      <div className="text-sm">👤 {data.prompt || 'Ma\'lumot so\'rash'}</div>
    </SimpleNode>
  );
});

export const DeliverySelectionNodeComponent = memo(function DeliverySelectionNode({ data, selected }: NodeProps<Node<{ zones?: string[] }>>) {
  return (
    <SimpleNode label="DELIVERY" color="#E0F2FE" selected={selected}>
      <div className="text-sm">🚚 Yetkazish tanlash</div>
    </SimpleNode>
  );
});

export const PickupSelectionNodeComponent = memo(function PickupSelectionNode({ selected }: NodeProps) {
  return (
    <SimpleNode label="PICKUP" color="#E0F2FE" selected={selected}>
      <div className="text-sm">🏪 Olib ketish</div>
    </SimpleNode>
  );
});

export const PromoValidationNodeComponent = memo(function PromoValidationNode({ data, selected }: NodeProps<Node<{ minOrder?: number }>>) {
  return (
    <SimpleNode label="PROMO VALIDATION" color="#FCE7F3" selected={selected}>
      <div className="text-sm">🎟️ Promo tekshiruv</div>
    </SimpleNode>
  );
});

export const PaymentMethodNodeComponent = memo(function PaymentMethodNode({ data, selected }: NodeProps<Node<{ methods?: string[] }>>) {
  return (
    <SimpleNode label="PAYMENT METHOD" color="#FCE7F3" selected={selected}>
      <div className="text-sm">💳 To'lov usuli</div>
    </SimpleNode>
  );
});

export const OrderConfirmationNodeComponent = memo(function OrderConfirmationNode({ selected }: NodeProps) {
  return (
    <SimpleNode label="ORDER CONFIRMATION" color="#D1FAE5" selected={selected}>
      <div className="text-sm">✅ Buyurtmani tasdiqlash</div>
    </SimpleNode>
  );
});

export const LocalNotificationNodeComponent = memo(function LocalNotificationNode({ data, selected }: NodeProps<Node<{ message?: string }>>) {
  return (
    <SimpleNode label="LOCAL NOTIFICATION" color="#FEF3C7" selected={selected}>
      <div className="text-sm">🔔 {data.message || 'Mahalliy xabar'}</div>
    </SimpleNode>
  );
});

export const OperatorHandoffNodeComponent = memo(function OperatorHandoffNode({ selected }: NodeProps) {
  return (
    <SimpleNode label="OPERATOR HANDOFF" color="#E0E7FF" selected={selected}>
      <div className="text-sm">👨‍💼 Operatorga o'tkazish</div>
    </SimpleNode>
  );
});
