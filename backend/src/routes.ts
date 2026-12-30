import { Router } from 'express';
import * as authController from './controllers/auth.controller';
import * as categoryController from './controllers/category.controller';
import * as taskController from './controllers/task.controller';
import { authMiddleware } from './middlewares/auth.middleware';
import { authRateLimiter } from './middlewares/rateLimit.middleware';

const router = Router();

router.post('/auth/register', authRateLimiter, authController.register);
router.post('/auth/login', authRateLimiter, authController.login);
router.post('/auth/logout', authMiddleware, authController.logout);
router.get('/auth/me', authMiddleware, authController.me);

router.get('/categories', authMiddleware, categoryController.getCategories);
router.post('/categories', authMiddleware, categoryController.createCategory);
router.patch('/categories/:id', authMiddleware, categoryController.updateCategory);
router.delete('/categories/:id', authMiddleware, categoryController.deleteCategory);

router.get('/tasks', authMiddleware, taskController.getTasks);
router.get('/tasks/:id', authMiddleware, taskController.getTaskDetail);
router.post('/tasks', authMiddleware, taskController.createTask);
router.patch('/tasks/:id', authMiddleware, taskController.updateTask);
router.delete('/tasks/:id', authMiddleware, taskController.deleteTask);

export default router;
