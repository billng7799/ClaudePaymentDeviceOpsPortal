import { v4 as uuidv4 } from 'uuid';
import {
  Device,
  CreateDeviceInput,
  UpdateDeviceStatusInput,
  Role,
} from '../types';
import { getIdempotentResult, setIdempotentResult } from '../utils/idempotency';
import { writeAuditLog } from '../utils/audit';

const devices = new Map<string, Device>();

export function listDevices(): Device[] {
  return Array.from(devices.values());
}

export function getDevice(id: string): Device | null {
  return devices.get(id) ?? null;
}

export function createDevice(
  input: CreateDeviceInput,
  actorRole: Role
): Device {
  const existing = getIdempotentResult<Device>(input.idempotencyKey);
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const device: Device = {
    id: uuidv4(),
    serialNumber: input.serialNumber,
    location: input.location,
    status: 'offline',
    lastSeenAt: now,
    firmwareVersion: input.firmwareVersion ?? '1.0.0',
    createdAt: now,
    updatedAt: now,
  };

  devices.set(device.id, device);
  setIdempotentResult(input.idempotencyKey, device);

  writeAuditLog(actorRole, 'device.create', 'device', device.id, {
    serialNumber: device.serialNumber,
    location: device.location,
  });

  return device;
}

export function updateDeviceStatus(
  id: string,
  input: UpdateDeviceStatusInput,
  actorRole: Role
): Device | null {
  const existingResult = getIdempotentResult<Device>(input.idempotencyKey);
  if (existingResult) {
    return existingResult;
  }

  const device = devices.get(id);
  if (!device) return null;

  const updated: Device = {
    ...device,
    status: input.status,
    lastSeenAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  devices.set(id, updated);
  setIdempotentResult(input.idempotencyKey, updated);

  writeAuditLog(actorRole, 'device.status_update', 'device', id, {
    previousStatus: device.status,
    newStatus: input.status,
  });

  return updated;
}

export function clearDevices(): void {
  devices.clear();
}
