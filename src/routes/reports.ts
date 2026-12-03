import { Router, Response } from 'express';
import { z } from 'zod';
import * as reconciliationService from '../services/reconciliationService';
import * as reportService from '../services/reportService';
import { requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

const PeriodSchema = z.object({
  periodStart: z.string().datetime(),
  periodEnd: z.string().datetime(),
  format: z.enum(['json', 'csv', 'pdf']).default('json'),
});

router.post('/reconciliation', requireRole('admin', 'ops'), async (req, res: Response) => {
  const parsed = PeriodSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() });
    return;
  }

  const { periodStart, periodEnd, format } = parsed.data;
  const role = (req as AuthenticatedRequest).role;

  const report = reconciliationService.generateReconciliationReport(periodStart, periodEnd, role);

  if (format === 'csv') {
    const csv = reportService.reportToCsv(report);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="reconciliation.csv"');
    res.send(csv);
    return;
  }

  if (format === 'pdf') {
    const pdf = await reportService.reportToPdf(report);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reconciliation.pdf"');
    res.send(pdf);
    return;
  }

  res.json(report);
});

export default router;
