import jsPDF from 'jspdf';
import type { Order } from '@/persistence/database';

export function exportOrderPdf(order: Order) {
  const doc = new jsPDF();
  let y = 20;

  doc.setFontSize(18);
  doc.text('OrderBot — Buyurtma cheki', 20, y);
  y += 10;

  doc.setFontSize(12);
  doc.text(`Buyurtma: ${order.orderNumber}`, 20, y); y += 7;
  doc.text(`Sana: ${new Date(order.createdAt).toLocaleString()}`, 20, y); y += 7;
  doc.text(`Status: ${order.status}`, 20, y); y += 7;
  doc.text(`To'lov: ${order.paymentMethod}`, 20, y); y += 12;

  doc.setFontSize(14);
  doc.text('Mahsulotlar:', 20, y); y += 8;

  doc.setFontSize(11);
  for (const item of order.items) {
    const line = `${item.productName}${item.variantLabel ? ' (' + item.variantLabel + ')' : ''} × ${item.quantity} = ${(item.lineTotal / 100).toLocaleString()} UZS`;
    doc.text(line, 20, y);
    y += 6;
    if (y > 270) { doc.addPage(); y = 20; }
  }

  y += 6;
  doc.text(`Oraliq jami: ${(order.subtotal / 100).toLocaleString()} UZS`, 20, y); y += 6;
  if (order.discount > 0) { doc.text(`Chegirma: -${(order.discount / 100).toLocaleString()} UZS`, 20, y); y += 6; }
  if (order.deliveryCharge > 0) { doc.text(`Yetkazish: ${(order.deliveryCharge / 100).toLocaleString()} UZS`, 20, y); y += 6; }

  doc.setFontSize(14);
  doc.text(`JAMI: ${(order.total / 100).toLocaleString()} UZS`, 20, y);

  doc.save(`order-${order.orderNumber}.pdf`);
}
