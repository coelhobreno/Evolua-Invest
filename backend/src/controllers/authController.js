import { AuthService } from '../services/authService.js';

/**
 * Controller para rotas de autenticação
 * Lida com requisições e respostas HTTP
 */
export class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * POST /api/auth/register
   * Registrar novo usuário
   */
  async register(req, res) {
    try {
      const { nome, email, senha, perfilRisco } = req.body;
      
      const result = await this.authService.register({
        nome,
        email,
        senha,
        perfilRisco
      });

      return res.status(201).json({
        success: true,
        message: 'Usuário registrado com sucesso',
        data: result
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * POST /api/auth/login
   * Login de usuário
   */
  async login(req, res) {
    try {
      const { email, senha } = req.body;
      
      const result = await this.authService.login({ email, senha });

      return res.status(200).json({
        success: true,
        message: 'Login realizado com sucesso',
        data: result
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * GET /api/auth/me
   * Obter dados do usuário autenticado
   */
  async me(req, res) {
    try {
      const userId = req.user.id;
      
      const user = await this.authService.getAuthenticatedUser(userId);

      return res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }
}
