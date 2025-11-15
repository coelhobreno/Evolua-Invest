import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/userRepository.js';

/**
 * Service para lógica de negócios de autenticação
 * Contém as regras de negócio da aplicação
 */
export class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
    this.saltRounds = 10;
  }

  /**
   * Registrar novo usuário
   */
  async register({ nome, email, senha, perfilRisco = null }) {
    // Validações
    if (!nome || !email || !senha) {
      throw new Error('Nome, email e senha são obrigatórios');
    }

    if (senha.length < 6) {
      throw new Error('A senha deve ter no mínimo 6 caracteres');
    }

    // Verificar se email já existe
    const emailExists = await this.userRepository.emailExists(email);
    if (emailExists) {
      throw new Error('Email já cadastrado');
    }

    // Hash da senha
    const senhaHash = await bcrypt.hash(senha, this.saltRounds);

    // Criar usuário
    const user = await this.userRepository.create({
      nome,
      email,
      senhaHash,
      perfilRisco
    });

    // Gerar token JWT
    const token = this.generateToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        perfilRisco: user.perfil_risco
      },
      token
    };
  }

  /**
   * Login de usuário
   */
  async login({ email, senha }) {
    // Validações
    if (!email || !senha) {
      throw new Error('Email e senha são obrigatórios');
    }

    // Buscar usuário
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    // Verificar senha
    const senhaValida = await bcrypt.compare(senha, user.senha_hash);
    if (!senhaValida) {
      throw new Error('Credenciais inválidas');
    }

    // Gerar token JWT
    const token = this.generateToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        perfilRisco: user.perfil_risco
      },
      token
    };
  }

  /**
   * Gerar token JWT
   */
  generateToken(userId, email) {
    return jwt.sign(
      { 
        id: userId, 
        email 
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: process.env.JWT_EXPIRES_IN || '7d' 
      }
    );
  }

  /**
   * Verificar token JWT
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Token inválido ou expirado');
    }
  }

  /**
   * Obter dados do usuário autenticado
   */
  async getAuthenticatedUser(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfilRisco: user.perfil_risco
    };
  }
}
