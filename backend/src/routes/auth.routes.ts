import { Router } from 'express';
import {
  register,
  login,
  getMe,
  getAllUsers,
  updateUserRole,
} from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';
import {
  registerValidator,
  loginValidator,
  validate,
} from '../middleware/validators';
import { body } from 'express-validator';

const router = Router();

// Public routes
router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);

// Protected routes
router.get('/me', authenticate, getMe);

// Admin-only routes
router.get('/users', authenticate, authorize('admin'), getAllUsers);
router.patch(
  '/users/:userId/role',
  authenticate,
  authorize('admin'),
  [body('role').isIn(['admin', 'sales']).withMessage('Role must be admin or sales'), validate],
  updateUserRole
);

export default router;
