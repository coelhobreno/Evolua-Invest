import { Router } from 'express';
import { PerfilRiscoController } from '../controllers/perfilRiscoController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();
const perfilController = new PerfilRiscoController();

/**
 * Rotas de perfil de risco (todas protegidas)
 */

// GET /api/perfil-risco/questionario - Obter questionário
router.get('/questionario', authenticateToken, (req, res) => 
  perfilController.getQuestionario(req, res)
);

// POST /api/perfil-risco/processar - Processar respostas
router.post('/processar', authenticateToken, (req, res) => 
  perfilController.processarQuestionario(req, res)
);

// GET /api/perfil-risco/meu-perfil - Obter meu perfil
router.get('/meu-perfil', authenticateToken, (req, res) => 
  perfilController.getMeuPerfil(req, res)
);

export default router;
