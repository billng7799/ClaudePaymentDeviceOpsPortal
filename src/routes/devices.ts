import { Router, Response } from 'express';
import { CreateDeviceSchema, UpdateDeviceStatusSchema } from '../types';
import * as deviceService from '../services/deviceService';
import { requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.get('/', requireRole('admin', 'ops', 'viewer'), (_req, res: Response) => {
  const devices = deviceService.listDevices();
  res.json(devices);
});

router.get('/:id', requireRole('admin', 'ops', 'viewer'), (req, res: Response) => {
  const device = deviceService.getDevice(req.params.id);
  if (!device) {
    res.status(404).json({ error: 'Device not found', code: 'NOT_FOUND' });
    return;
  }
  res.json(device);
});

router.post('/', requireRole('admin', 'ops'), (req, res: Response) => {
  const parsed = CreateDeviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    return;
  }

  const role = (req as AuthenticatedRequest).role;
  const device = deviceService.createDevice(parsed.data, role);
  res.status(201).json(device);
});

router.patch('/:id/status', requireRole('admin', 'ops'), (req, res: Response) => {
  const parsed = UpdateDeviceStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    return;
  }

  const role = (req as AuthenticatedRequest).role;
  const device = deviceService.updateDeviceStatus(req.params.id, parsed.data, role);

  if (!device) {
    res.status(404).json({ error: 'Device not found', code: 'NOT_FOUND' });
    return;
  }

  res.json(device);
});

export default router;
