import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();
const authController = new AuthController();

/**
 * Rotas de autenticação
 */

// POST /api/auth/register - Registrar novo usuário
router.post('/register', (req, res) => authController.register(req, res));

// POST /api/auth/login - Login de usuário
router.post('/login', (req, res) => authController.login(req, res));

// GET /api/auth/me - Obter dados do usuário autenticado (rota protegida)
router.get('/me', authenticateToken, (req, res) => authController.me(req, res));

export default router;
