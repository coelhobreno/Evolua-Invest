import { sql } from '../config/database.js';

/**
 * Service para módulos educativos contextuais (F7)
 */
export class EducacaoService {
  /**
   * Listar conteúdos educativos
   */
  async listarConteudos(filtros = {}) {
    const { categoria, nivel, perfil } = filtros;
    
    let query = sql`SELECT * FROM conteudos_educativos WHERE 1=1`;
    
    if (categoria) {
      query = sql`SELECT * FROM conteudos_educativos WHERE categoria = ${categoria}`;
    }
    
    if (nivel) {
      query = sql`SELECT * FROM conteudos_educativos WHERE nivel = ${nivel}`;
    }

    const result = await query;
    return result;
  }

  /**
   * Obter conteúdo por ID
   */
  async obterConteudo(conteudoId) {
    const result = await sql`
      SELECT * FROM conteudos_educativos
      WHERE id = ${conteudoId}
      LIMIT 1
    `;
    
    return result[0] || null;
  }

  /**
   * Obter conteúdos personalizados por perfil
   */
  async obterConteudosPersonalizados(userId, perfilRisco) {
    // Conteúdos recomendados por perfil
    const categoriasPorPerfil = {
      conservador: ['renda_fixa', 'diversificacao', 'perfil_risco'],
      moderado: ['diversificacao', 'tipos_ativos', 'perfil_risco'],
      arrojado: ['tipos_ativos', 'analise_tecnica', 'gestao_risco']
    };

    const categorias = categoriasPorPerfil[perfilRisco] || ['diversificacao'];
    
    const result = await sql`
      SELECT * FROM conteudos_educativos
      WHERE categoria = ANY(${categorias})
      ORDER BY data_criacao DESC
      LIMIT 10
    `;
    
    return result;
  }

  /**
   * Obter conteúdo vinculado a alerta
   */
  async obterConteudoPorCategoria(categoria) {
    const result = await sql`
      SELECT * FROM conteudos_educativos
      WHERE categoria = ${categoria}
      ORDER BY data_criacao DESC
      LIMIT 3
    `;
    
    return result;
  }

  /**
   * Buscar conteúdos
   */
  async buscarConteudos(termo) {
    const result = await sql`
      SELECT * FROM conteudos_educativos
      WHERE titulo ILIKE ${'%' + termo + '%'} 
         OR descricao ILIKE ${'%' + termo + '%'}
      ORDER BY data_criacao DESC
      LIMIT 20
    `;
    
    return result;
  }
}
