import { v4 as uuidv4 } from 'uuid';
import {
  Transaction,
  ReconciliationReport,
  Role,
} from '../types';
import { addCents, subtractCents } from '../utils/money';
import { writeAuditLog } from '../utils/audit';

// Seed some demo transactions (amounts in cents)
const transactions: Transaction[] = [
  {
    id: uuidv4(),
    deviceId: '00000000-0000-0000-0000-000000000001',
    amountCents: 1299,
    currency: 'CAD',
    type: 'sale',
    status: 'settled',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    settledAt: new Date(Date.now() - 86000000).toISOString(),
  },
  {
    id: uuidv4(),
    deviceId: '00000000-0000-0000-0000-000000000001',
    amountCents: 499,
    currency: 'CAD',
    type: 'refund',
    status: 'settled',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    settledAt: new Date(Date.now() - 43000000).toISOString(),
  },
  {
    id: uuidv4(),
    deviceId: '00000000-0000-0000-0000-000000000002',
    amountCents: 2500,
    currency: 'CAD',
    type: 'sale',
    status: 'settled',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    settledAt: new Date(Date.now() - 7000000).toISOString(),
  },
];

export function generateReconciliationReport(
  periodStart: string,
  periodEnd: string,
  actorRole: Role
): ReconciliationReport {
  const start = new Date(periodStart).getTime();
  const end = new Date(periodEnd).getTime();

  const inPeriod = transactions.filter((t) => {
    const ts = new Date(t.createdAt).getTime();
    return ts >= start && ts <= end && t.status === 'settled';
  });

  let totalSalesCents = 0;
  let totalRefundsCents = 0;

  for (const t of inPeriod) {
    if (t.type === 'sale') {
      totalSalesCents = addCents(totalSalesCents, t.amountCents);
    } else if (t.type === 'refund') {
      totalRefundsCents = addCents(totalRefundsCents, t.amountCents);
    }
  }

  const netCents = subtractCents(totalSalesCents, totalRefundsCents);
  const deviceIds = new Set(inPeriod.map((t) => t.deviceId));

  const report: ReconciliationReport = {
    generatedAt: new Date().toISOString(),
    periodStart,
    periodEnd,
    totalSalesCents,
    totalRefundsCents,
    netCents,
    transactionCount: inPeriod.length,
    deviceCount: deviceIds.size,
  };

  writeAuditLog(actorRole, 'reconciliation.generate', 'report', report.generatedAt, {
    periodStart,
    periodEnd,
    netCents,
  });

  return report;
}

export function getTransactions(): Transaction[] {
  return [...transactions];
}
