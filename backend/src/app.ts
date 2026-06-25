import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { getHealthMeta, swaggerSpec } from './config/swagger.js';
import { errorHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.route.js';
import borrowerRoutes from './modules/borrower/borrower.route.js';
import loanRoutes from './modules/loan/loan.route.js';
import paymentRoutes from './modules/payment/payment.route.js';
import dashboardRoutes from './modules/dashboard/dashboard.route.js';
import adminUserRoutes from './modules/users/user.route.js';

export function createApp() {
  const app = express();
  const healthMeta = getHealthMeta();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use('/uploads', express.static(path.resolve('uploads')));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: healthMeta.service,
      version: healthMeta.version,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/auth', authRoutes);
  app.use('/borrower', borrowerRoutes);
  app.use('/loans', loanRoutes);
  app.use('/payments', paymentRoutes);
  app.use('/dashboard', dashboardRoutes);
  app.use('/admin/users', adminUserRoutes);

  app.use(errorHandler);

  return app;
}
