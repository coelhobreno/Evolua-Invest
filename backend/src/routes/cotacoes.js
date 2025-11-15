import { Router } from 'express';
import { CotacaoService } from '../services/cotacaoService.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();
const cotacaoService = new CotacaoService();

// GET /api/cotacoes/:ticker - Obter cotação de um ativo
router.get('/:ticker', authenticateToken, async (req, res) => {
  try {
    const cotacao = await cotacaoService.obterCotacao(req.params.ticker);
    res.json({ success: true, data: cotacao });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/cotacoes/multiplas - Obter cotações de múltiplos ativos
router.post('/multiplas', authenticateToken, async (req, res) => {
  try {
    const { tickers } = req.body;
    const cotacoes = await cotacaoService.obterCotacoes(tickers);
    res.json({ success: true, data: cotacoes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/cotacoes/:ticker/historico - Obter histórico de preços
router.get('/:ticker/historico', authenticateToken, async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;
    const historico = await cotacaoService.obterHistorico(
      req.params.ticker,
      dataInicio,
      dataFim
    );
    res.json({ success: true, data: historico });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
