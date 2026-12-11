import express from 'express';

import { authenticateUser, authorizeRole } from '../middlewares/auth.middleware.js';
import {
  addDepartment,
  editDepartment,
  getDepartment,
  getDepartments,
  removeDepartment
} from '../controllers/department.controller.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/', authorizeRole('admin', 'manager'), getDepartments);
router.get('/:id', authorizeRole('admin', 'manager'), getDepartment);
router.post('/', authorizeRole('admin'), addDepartment);
router.put('/:id', authorizeRole('admin'), editDepartment);
router.delete('/:id', authorizeRole('admin'), removeDepartment);

export default router;
