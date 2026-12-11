import express from 'express';
import { authenticateUser, authorizeRole } from '../middlewares/auth.middleware.js';
import { dashboardStatsController } from '../controllers/dashboard.controller.js';


const router=express.Router()

router.get('/',authenticateUser,authorizeRole('admin','manager'),dashboardStatsController)

export default router