import { sql } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Repository para operações de ativos (carteira consolidada)
 */
export class AtivoRepository {
  /**
   * Atualizar ou criar ativo na carteira
   */
  async upsert(userId, ativo) {
    const { ticker, quantidade, precoMedio, tipoAtivo } = ativo;
    
    // Verificar se ativo já existe
    const existente = await sql`
      SELECT * FROM ativos
      WHERE usuario_id = ${userId} AND ticker = ${ticker}
      LIMIT 1
    `;

    if (existente.length > 0) {
      // Atualizar ativo existente
      const result = await sql`
        UPDATE ativos
        SET quantidade = ${quantidade},
            preco_medio = ${precoMedio},
            tipo_ativo = ${tipoAtivo}
        WHERE usuario_id = ${userId} AND ticker = ${ticker}
        RETURNING *
      `;
      return result[0];
    } else {
      // Criar novo ativo
      const id = randomUUID();
      const result = await sql`
        INSERT INTO ativos (id, usuario_id, ticker, quantidade, preco_medio, tipo_ativo)
        VALUES (${id}, ${userId}, ${ticker}, ${quantidade}, ${precoMedio}, ${tipoAtivo})
        RETURNING *
      `;
      return result[0];
    }
  }

  /**
   * Obter carteira completa do usuário
   */
  async getCarteira(userId) {
    const result = await sql`
      SELECT * FROM ativos
      WHERE usuario_id = ${userId} AND quantidade > 0
      ORDER BY tipo_ativo, ticker
    `;
    
    return result;
  }

  /**
   * Obter ativo específico
   */
  async findByTicker(userId, ticker) {
    const result = await sql`
      SELECT * FROM ativos
      WHERE usuario_id = ${userId} AND ticker = ${ticker}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Deletar ativo (quando quantidade chega a zero)
   */
  async delete(userId, ticker) {
    await sql`
      DELETE FROM ativos
      WHERE usuario_id = ${userId} AND ticker = ${ticker}
    `;
    
    return true;
  }

  /**
   * Obter distribuição por tipo de ativo
   */
  async getDistribuicao(userId) {
    const result = await sql`
      SELECT 
        tipo_ativo,
        COUNT(*) as quantidade_ativos,
        SUM(quantidade * preco_medio) as valor_total
      FROM ativos
      WHERE usuario_id = ${userId} AND quantidade > 0
      GROUP BY tipo_ativo
      ORDER BY valor_total DESC
    `;
    
    return result;
  }

  /**
   * Calcular patrimônio total
   */
  async getPatrimonioTotal(userId) {
    const result = await sql`
      SELECT SUM(quantidade * preco_medio) as patrimonio_total
      FROM ativos
      WHERE usuario_id = ${userId} AND quantidade > 0
    `;
    
    return parseFloat(result[0]?.patrimonio_total || 0);
  }
}
