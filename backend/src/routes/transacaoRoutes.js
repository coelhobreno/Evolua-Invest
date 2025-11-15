import { Router } from 'express';
import { TransacaoController } from '../controllers/transacaoController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();
const transacaoController = new TransacaoController();

/**
 * Rotas de transações (todas protegidas)
 */

// POST /api/transacoes - Registrar nova transação
router.post('/', authenticateToken, (req, res) => 
  transacaoController.registrar(req, res)
);

// GET /api/transacoes - Listar transações
router.get('/', authenticateToken, (req, res) => 
  transacaoController.listar(req, res)
);

// GET /api/transacoes/carteira - Obter carteira consolidada
router.get('/carteira', authenticateToken, (req, res) => 
  transacaoController.obterCarteira(req, res)
);

// GET /api/transacoes/estatisticas - Obter estatísticas
router.get('/estatisticas', authenticateToken, (req, res) => 
  transacaoController.obterEstatisticas(req, res)
);

// DELETE /api/transacoes/:id - Deletar transação
router.delete('/:id', authenticateToken, (req, res) => 
  transacaoController.deletar(req, res)
);

export default router;
