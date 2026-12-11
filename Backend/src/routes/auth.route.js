import express from 'express';

import {
  acceptInvitationController,
  changePasswordController,
  forgotPasswordController,
  loginController,
  logoutController,
  meController,
  refreshController,
  resetPasswordController
} from '../controllers/auth.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public
router.post('/login', loginController);
router.post('/refresh', refreshController);
router.post('/accept-invitation', acceptInvitationController);
router.post('/forgot-password', forgotPasswordController);
router.post('/reset-password', resetPasswordController);

// Logged in
router.post('/logout', authenticateUser, logoutController);
router.get('/me', authenticateUser, meController);
router.patch('/change-password', authenticateUser, changePasswordController);

export default router;
