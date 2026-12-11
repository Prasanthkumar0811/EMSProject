import express from 'express';

import { authenticateUser, authorizeRole } from '../middlewares/auth.middleware.js';
import {
  addEmployee,
  getEmployee,
  getEmployees,
  getMyProfileController,
  removeEmployee,
  resendInvitationController,
  updateEmployeeController,
  updateEmployeeStatusController
} from '../controllers/employee.controller.js';
import upload from '../config/multer.js';

const router = express.Router();

router.use(authenticateUser);

// Own profile: any logged-in user who has an employee record
router.get('/profile', getMyProfileController);

router.get('/', authorizeRole('admin', 'manager'), getEmployees);
router.post('/', authorizeRole('admin'), upload.single('profileImage'), addEmployee);
router.get('/:id', authorizeRole('admin', 'manager'), getEmployee);
router.put('/:id', authorizeRole('admin', 'manager'), upload.single('profileImage'), updateEmployeeController);
router.delete('/:id', authorizeRole('admin'), removeEmployee);
router.patch('/:id/status', authorizeRole('admin'), updateEmployeeStatusController);
router.post('/:id/resend-invitation', authorizeRole('admin'), resendInvitationController);

export default router;
