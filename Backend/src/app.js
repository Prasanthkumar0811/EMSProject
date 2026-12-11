import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import employeeRoutes from './routes/employee.route.js';
import authRoutes from './routes/auth.route.js';
import dashboardRoutes from './routes/dashboard.route.js';
import departmentRoutes from './routes/department.route.js';
import errorHandler from './middlewares/error.middleware.js';
import { UPLOAD_DIR } from './utils/fileHelpers.js';

const app = express();

// Allow images in /uploads to be shown by the frontend on another origin (port 4200)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// credentials: true lets the browser send the httpOnly refresh-token cookie
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use('/uploads', express.static(UPLOAD_DIR));

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/', (req, res) => {
  res.status(200).json({ message: 'EMS Backend is running' });
});

// Unknown API route
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

export default app;
