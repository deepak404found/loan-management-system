import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import { loginSchema, registerSchema } from '../../validators/auth.validator.js';
import { authController } from './auth.controller.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register.bind(authController));
router.post('/login', validate(loginSchema), authController.login.bind(authController));

export default router;
