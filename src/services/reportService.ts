import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';
import { ReconciliationReport } from '../types';
import { formatCents } from '../utils/money';

export function reportToCsv(report: ReconciliationReport): string {
  const rows = [
    {
      generatedAt: report.generatedAt,
      periodStart: report.periodStart,
      periodEnd: report.periodEnd,
      totalSales: formatCents(report.totalSalesCents),
      totalRefunds: formatCents(report.totalRefundsCents),
      net: formatCents(report.netCents),
      transactionCount: report.transactionCount,
      deviceCount: report.deviceCount,
    },
  ];

  const parser = new Parser({
    fields: [
      'generatedAt',
      'periodStart',
      'periodEnd',
      'totalSales',
      'totalRefunds',
      'net',
      'transactionCount',
      'deviceCount',
    ],
  });

  return parser.parse(rows);
}

export function reportToPdf(report: ReconciliationReport): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text('Payment Device Reconciliation Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${report.generatedAt}`);
    doc.text(`Period: ${report.periodStart} → ${report.periodEnd}`);
    doc.moveDown();

    doc.fontSize(12).text(`Total Sales:     $${formatCents(report.totalSalesCents)}`);
    doc.text(`Total Refunds:   $${formatCents(report.totalRefundsCents)}`);
    doc.text(`Net:             $${formatCents(report.netCents)}`);
    doc.moveDown();
    doc.text(`Transactions:    ${report.transactionCount}`);
    doc.text(`Devices:         ${report.deviceCount}`);

    doc.end();
  });
}
