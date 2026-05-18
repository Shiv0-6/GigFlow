import { Router } from 'express';
import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  exportLeadsCSV,
  getLeadStats,
} from '../controllers/lead.controller';
import { authenticate, authorize } from '../middleware/auth';
import {
  createLeadValidator,
  updateLeadValidator,
  leadQueryValidator,
  validate,
} from '../middleware/validators';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/stats', getLeadStats);
router.get('/export', exportLeadsCSV);

router.get('/', leadQueryValidator, validate, getLeads);
router.post('/', createLeadValidator, validate, createLead);

router.get('/:id', getLeadById);
router.put('/:id', updateLeadValidator, validate, updateLead);
router.delete('/:id', authorize('admin'), deleteLead);

export default router;
