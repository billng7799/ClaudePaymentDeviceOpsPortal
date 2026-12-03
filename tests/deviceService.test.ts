import {
  createDevice,
  getDevice,
  updateDeviceStatus,
  listDevices,
  clearDevices,
} from '../src/services/deviceService';
import { clearIdempotencyStore } from '../src/utils/idempotency';
import { clearAuditLog, getAuditLog } from '../src/utils/audit';

beforeEach(() => {
  clearDevices();
  clearIdempotencyStore();
  clearAuditLog();
});

describe('deviceService', () => {
  it('creates a device and writes an audit log', () => {
    const device = createDevice(
      {
        serialNumber: 'SN-001',
        location: 'Store A',
        firmwareVersion: '1.2.0',
        idempotencyKey: 'key-1',
      },
      'admin'
    );

    expect(device.serialNumber).toBe('SN-001');
    expect(device.status).toBe('offline');
    expect(listDevices()).toHaveLength(1);

    const logs = getAuditLog();
    expect(logs).toHaveLength(1);
    expect(logs[0].action).toBe('device.create');
  });

  it('returns the same device for duplicate idempotency key', () => {
    const first = createDevice(
      {
        serialNumber: 'SN-002',
        location: 'Store B',
        idempotencyKey: 'dup-key',
      },
      'ops'
    );

    const second = createDevice(
      {
        serialNumber: 'SN-999', // different data
        location: 'Store Z',
        idempotencyKey: 'dup-key',
      },
      'ops'
    );

    expect(second.id).toBe(first.id);
    expect(second.serialNumber).toBe('SN-002');
    expect(listDevices()).toHaveLength(1);
  });

  it('updates device status and records previous status in audit', () => {
    const device = createDevice(
      {
        serialNumber: 'SN-003',
        location: 'Store C',
        idempotencyKey: 'key-3',
      },
      'admin'
    );

    const updated = updateDeviceStatus(
      device.id,
      { status: 'online', idempotencyKey: 'status-1' },
      'ops'
    );

    expect(updated?.status).toBe('online');
    expect(getDevice(device.id)?.status).toBe('online');

    const logs = getAuditLog();
    const statusLog = logs.find((l) => l.action === 'device.status_update');
    expect(statusLog?.metadata).toMatchObject({
      previousStatus: 'offline',
      newStatus: 'online',
    });
  });

  it('returns null when updating a non-existent device', () => {
    const result = updateDeviceStatus(
      '00000000-0000-0000-0000-000000000099',
      { status: 'error', idempotencyKey: 'missing' },
      'admin'
    );
    expect(result).toBeNull();
  });
});
