import { z } from 'zod';

export const RoleSchema = z.enum(['admin', 'ops', 'viewer']);
export type Role = z.infer<typeof RoleSchema>;

export const DeviceStatusSchema = z.enum(['online', 'offline', 'error', 'maintenance']);
export type DeviceStatus = z.infer<typeof DeviceStatusSchema>;

export const DeviceSchema = z.object({
  id: z.string().uuid(),
  serialNumber: z.string().min(1),
  location: z.string().min(1),
  status: DeviceStatusSchema,
  lastSeenAt: z.string().datetime(),
  firmwareVersion: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Device = z.infer<typeof DeviceSchema>;

export const CreateDeviceSchema = z.object({
  serialNumber: z.string().min(1),
  location: z.string().min(1),
  firmwareVersion: z.string().default('1.0.0'),
  idempotencyKey: z.string().min(1),
});
export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;

export const UpdateDeviceStatusSchema = z.object({
  status: DeviceStatusSchema,
  idempotencyKey: z.string().min(1),
});
export type UpdateDeviceStatusInput = z.infer<typeof UpdateDeviceStatusSchema>;

export const TransactionSchema = z.object({
  id: z.string().uuid(),
  deviceId: z.string().uuid(),
  amountCents: z.number().int(),
  currency: z.literal('CAD'),
  type: z.enum(['sale', 'refund', 'void']),
  status: z.enum(['pending', 'settled', 'failed']),
  createdAt: z.string().datetime(),
  settledAt: z.string().datetime().optional(),
});
export type Transaction = z.infer<typeof TransactionSchema>;

export const ReconciliationReportSchema = z.object({
  generatedAt: z.string().datetime(),
  periodStart: z.string().datetime(),
  periodEnd: z.string().datetime(),
  totalSalesCents: z.number().int(),
  totalRefundsCents: z.number().int(),
  netCents: z.number().int(),
  transactionCount: z.number().int(),
  deviceCount: z.number().int(),
});
export type ReconciliationReport = z.infer<typeof ReconciliationReportSchema>;

export const AuditLogEntrySchema = z.object({
  id: z.string().uuid(),
  actorRole: RoleSchema,
  action: z.string(),
  resourceType: z.string(),
  resourceId: z.string(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.string().datetime(),
});
export type AuditLogEntry = z.infer<typeof AuditLogEntrySchema>;

export interface ApiError {
  error: string;
  code: string;
}
