import ExcelJS from 'exceljs';
import type { Order } from '@/persistence/database';

export async function exportOrdersXlsx(orders: Order[]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Orders');

  ws.columns = [
    { header: 'Order Number', key: 'orderNumber', width: 20 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Total (UZS)', key: 'total', width: 15 },
    { header: 'Payment', key: 'paymentMethod', width: 20 },
    { header: 'Created', key: 'createdAt', width: 20 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  for (const o of orders) {
    ws.addRow({
      orderNumber: o.orderNumber,
      status: o.status,
      total: o.total / 100,
      paymentMethod: o.paymentMethod,
      createdAt: new Date(o.createdAt).toISOString(),
    });
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `orders-${new Date().toISOString().slice(0,10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
