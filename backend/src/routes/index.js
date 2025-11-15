import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController.js';
import { AnaliseService } from '../services/analiseService.js';
import { AlertaService } from '../services/alertaService.js';
import { SimuladorService } from '../services/simuladorService.js';
import { EducacaoService } from '../services/educacaoService.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();

// Controllers e Services
const dashboardController = new DashboardController();
const analiseService = new AnaliseService();
const alertaService = new AlertaService();
const simuladorService = new SimuladorService();
const educacaoService = new EducacaoService();

// ===== F3: DASHBOARD =====
router.get('/dashboard', authenticateToken, (req, res) => dashboardController.getDashboard(req, res));

// ===== F4: ANÁLISE DE CARTEIRA =====
router.get('/analise', authenticateToken, async (req, res) => {
  try {
    const analise = await analiseService.analisarCarteira(req.user.id);
    res.json({ success: true, data: analise });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ===== F5: ALERTAS =====
router.post('/alertas/gerar', authenticateToken, async (req, res) => {
  try {
    const alertas = await alertaService.gerarAlertas(req.user.id);
    res.json({ success: true, data: alertas });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get('/alertas', authenticateToken, async (req, res) => {
  try {
    const alertas = await alertaService.listarAlertas(req.user.id, req.query.naoLidos === 'true');
    res.json({ success: true, data: alertas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/alertas/:id/lido', authenticateToken, async (req, res) => {
  try {
    await alertaService.marcarComoLido(req.params.id, req.user.id);
    res.json({ success: true, message: 'Alerta marcado como lido' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ===== F6: SIMULADOR =====
router.post('/simulador/projecao', authenticateToken, async (req, res) => {
  try {
    const resultado = await simuladorService.simularProjecao(req.user.id, req.body);
    res.json({ success: true, data: resultado });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/simulador/backtesting', authenticateToken, async (req, res) => {
  try {
    const resultado = await simuladorService.simularBacktesting(req.user.id, req.body);
    res.json({ success: true, data: resultado });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get('/simulador/historico', authenticateToken, async (req, res) => {
  try {
    const simulacoes = await simuladorService.listarSimulacoes(req.user.id);
    res.json({ success: true, data: simulacoes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== F7: EDUCAÇÃO =====
router.get('/educacao/conteudos', authenticateToken, async (req, res) => {
  try {
    const conteudos = await educacaoService.listarConteudos(req.query);
    res.json({ success: true, data: conteudos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/educacao/conteudos/:id', authenticateToken, async (req, res) => {
  try {
    const conteudo = await educacaoService.obterConteudo(req.params.id);
    if (!conteudo) {
      return res.status(404).json({ success: false, error: 'Conteúdo não encontrado' });
    }
    res.json({ success: true, data: conteudo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/educacao/personalizados', authenticateToken, async (req, res) => {
  try {
    const { perfilRisco } = req.query;
    const conteudos = await educacaoService.obterConteudosPersonalizados(req.user.id, perfilRisco);
    res.json({ success: true, data: conteudos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/educacao/buscar', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    const conteudos = await educacaoService.buscarConteudos(q);
    res.json({ success: true, data: conteudos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
