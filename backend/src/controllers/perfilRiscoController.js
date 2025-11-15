import { PerfilRiscoService } from '../services/perfilRiscoService.js';

/**
 * Controller para rotas de perfil de risco
 */
export class PerfilRiscoController {
  constructor() {
    this.perfilService = new PerfilRiscoService();
  }

  /**
   * GET /api/perfil-risco/questionario
   * Obter questionário de perfil
   */
  async getQuestionario(req, res) {
    try {
      const questionario = this.perfilService.getQuestionario();
      
      return res.status(200).json({
        success: true,
        data: questionario
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * POST /api/perfil-risco/processar
   * Processar respostas do questionário
   */
  async processarQuestionario(req, res) {
    try {
      const userId = req.user.id;
      const { respostas } = req.body;

      const resultado = await this.perfilService.processarQuestionario(userId, respostas);

      return res.status(200).json({
        success: true,
        message: 'Perfil de risco calculado com sucesso',
        data: resultado
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * GET /api/perfil-risco/meu-perfil
   * Obter perfil do usuário autenticado
   */
  async getMeuPerfil(req, res) {
    try {
      const userId = req.user.id;
      
      const perfil = await this.perfilService.obterPerfil(userId);

      if (!perfil) {
        return res.status(404).json({
          success: false,
          message: 'Perfil de risco não encontrado. Complete o questionário primeiro.'
        });
      }

      return res.status(200).json({
        success: true,
        data: perfil
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}
