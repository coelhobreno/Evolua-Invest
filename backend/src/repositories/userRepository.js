import { sql } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Repository para operações de banco de dados relacionadas a usuários
 * Camada de abstração para acesso aos dados
 */
export class UserRepository {
  /**
   * Criar novo usuário
   */
  async create({ nome, email, senhaHash, perfilRisco }) {
    const id = randomUUID();
    
    const result = await sql`
      INSERT INTO usuarios (id, nome, email, senha_hash, perfil_risco)
      VALUES (${id}, ${nome}, ${email}, ${senhaHash}, ${perfilRisco})
      RETURNING id, nome, email, perfil_risco, data_criacao
    `;
    
    return result[0];
  }

  /**
   * Buscar usuário por email
   */
  async findByEmail(email) {
    const result = await sql`
      SELECT * FROM usuarios
      WHERE email = ${email}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Buscar usuário por ID
   */
  async findById(id) {
    const result = await sql`
      SELECT id, nome, email, perfil_risco, data_criacao, data_atualizacao
      FROM usuarios
      WHERE id = ${id}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Atualizar perfil de risco do usuário
   */
  async updatePerfilRisco(userId, perfilRisco) {
    const result = await sql`
      UPDATE usuarios
      SET perfil_risco = ${perfilRisco}
      WHERE id = ${userId}
      RETURNING id, nome, email, perfil_risco, data_atualizacao
    `;
    
    return result[0];
  }

  /**
   * Atualizar dados do usuário
   */
  async update(userId, { nome, email }) {
    const result = await sql`
      UPDATE usuarios
      SET nome = ${nome}, email = ${email}
      WHERE id = ${userId}
      RETURNING id, nome, email, perfil_risco, data_atualizacao
    `;
    
    return result[0];
  }

  /**
   * Deletar usuário
   */
  async delete(userId) {
    await sql`
      DELETE FROM usuarios
      WHERE id = ${userId}
    `;
    
    return true;
  }

  /**
   * Verificar se email já existe
   */
  async emailExists(email) {
    const result = await sql`
      SELECT COUNT(*) as count FROM usuarios
      WHERE email = ${email}
    `;
    
    return result[0].count > 0;
  }
}
