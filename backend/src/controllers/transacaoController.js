import { TransacaoService } from '../services/transacaoService.js';

/**
 * Controller para rotas de transações
 */
export class TransacaoController {
  constructor() {
    this.transacaoService = new TransacaoService();
  }

  /**
   * POST /api/transacoes
   * Registrar nova transação
   */
  async registrar(req, res) {
    try {
      const userId = req.user.id;
      const dadosTransacao = req.body;

      const transacao = await this.transacaoService.registrarTransacao(userId, dadosTransacao);

      return res.status(201).json({
        success: true,
        message: 'Transação registrada com sucesso',
        data: transacao
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * GET /api/transacoes
   * Listar transações do usuário
   */
  async listar(req, res) {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;

      const transacoes = await this.transacaoService.listarTransacoes(userId, limit, offset);

      return res.status(200).json({
        success: true,
        data: transacoes
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * GET /api/transacoes/carteira
   * Obter carteira consolidada
   */
  async obterCarteira(req, res) {
    try {
      const userId = req.user.id;

      const carteira = await this.transacaoService.obterCarteira(userId);

      return res.status(200).json({
        success: true,
        data: carteira
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * DELETE /api/transacoes/:id
   * Deletar transação
   */
  async deletar(req, res) {
    try {
      const userId = req.user.id;
      const transacaoId = req.params.id;

      await this.transacaoService.deletarTransacao(userId, transacaoId);

      return res.status(200).json({
        success: true,
        message: 'Transação deletada com sucesso'
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * GET /api/transacoes/estatisticas
   * Obter estatísticas de transações
   */
  async obterEstatisticas(req, res) {
    try {
      const userId = req.user.id;

      const estatisticas = await this.transacaoService.obterEstatisticas(userId);

      return res.status(200).json({
        success: true,
        data: estatisticas
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}
