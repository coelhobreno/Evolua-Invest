import { sql } from '../config/database.js';

/**
 * Repository para operações relacionadas ao perfil de risco
 */
export class PerfilRiscoRepository {
  /**
   * Salvar respostas do questionário de perfil
   */
  async salvarRespostas(userId, respostas, perfilCalculado) {
    const result = await sql`
      UPDATE usuarios
      SET perfil_risco = ${perfilCalculado},
          questionario_respostas = ${JSON.stringify(respostas)}
      WHERE id = ${userId}
      RETURNING id, nome, email, perfil_risco
    `;
    
    return result[0];
  }

  /**
   * Obter perfil de risco do usuário
   */
  async obterPerfil(userId) {
    const result = await sql`
      SELECT perfil_risco, questionario_respostas
      FROM usuarios
      WHERE id = ${userId}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Obter alocação ideal por perfil
   */
  getAlocacaoIdeal(perfil) {
    const alocacoes = {
      conservador: {
        renda_fixa: 70,
        acao: 15,
        fii: 10,
        cripto: 0,
        outros: 5
      },
      moderado: {
        renda_fixa: 40,
        acao: 35,
        fii: 15,
        cripto: 5,
        outros: 5
      },
      arrojado: {
        renda_fixa: 15,
        acao: 50,
        fii: 20,
        cripto: 10,
        outros: 5
      }
    };

    return alocacoes[perfil] || alocacoes.moderado;
  }
}
