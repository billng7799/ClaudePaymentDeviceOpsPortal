import { v4 as uuidv4 } from 'uuid';
import { AuditLogEntry, Role } from '../types';

const auditLog: AuditLogEntry[] = [];

export function writeAuditLog(
  actorRole: Role,
  action: string,
  resourceType: string,
  resourceId: string,
  metadata?: Record<string, unknown>
): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: uuidv4(),
    actorRole,
    action,
    resourceType,
    resourceId,
    metadata,
    createdAt: new Date().toISOString(),
  };

  // Immutable append
  auditLog.push(Object.freeze(entry));
  return entry;
}

export function getAuditLog(): readonly AuditLogEntry[] {
  return auditLog;
}

export function clearAuditLog(): void {
  auditLog.length = 0;
}
