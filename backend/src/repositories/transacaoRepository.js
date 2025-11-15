import { sql } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Repository para operações de transações
 */
export class TransacaoRepository {
  /**
   * Criar nova transação
   */
  async create(userId, transacao) {
    const id = randomUUID();
    const { ticker, tipo, quantidade, precoUnitario, dataTransacao, corretora, taxa, observacoes } = transacao;
    
    const result = await sql`
      INSERT INTO transacoes (
        id, usuario_id, ticker, tipo, quantidade, preco_unitario, 
        data_transacao, corretora, taxa, observacoes
      )
      VALUES (
        ${id}, ${userId}, ${ticker}, ${tipo}, ${quantidade}, ${precoUnitario},
        ${dataTransacao}, ${corretora || null}, ${taxa || 0}, ${observacoes || null}
      )
      RETURNING *
    `;
    
    return result[0];
  }

  /**
   * Listar transações do usuário
   */
  async findByUser(userId, limit = 50, offset = 0) {
    const result = await sql`
      SELECT * FROM transacoes
      WHERE usuario_id = ${userId}
      ORDER BY data_transacao DESC, data_criacao DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
    
    return result;
  }

  /**
   * Obter transação por ID
   */
  async findById(transacaoId, userId) {
    const result = await sql`
      SELECT * FROM transacoes
      WHERE id = ${transacaoId} AND usuario_id = ${userId}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Deletar transação
   */
  async delete(transacaoId, userId) {
    await sql`
      DELETE FROM transacoes
      WHERE id = ${transacaoId} AND usuario_id = ${userId}
    `;
    
    return true;
  }

  /**
   * Obter estatísticas de transações
   */
  async getEstatisticas(userId) {
    const result = await sql`
      SELECT 
        COUNT(*) as total_transacoes,
        COUNT(DISTINCT ticker) as total_ativos,
        SUM(CASE WHEN tipo = 'compra' THEN quantidade * preco_unitario ELSE 0 END) as total_investido,
        SUM(CASE WHEN tipo = 'venda' THEN quantidade * preco_unitario ELSE 0 END) as total_vendido
      FROM transacoes
      WHERE usuario_id = ${userId}
    `;
    
    return result[0];
  }
}
