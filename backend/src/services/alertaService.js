import { sql } from '../config/database.js';
import { randomUUID } from 'crypto';
import { AnaliseService } from './analiseService.js';

/**
 * Service para sistema de alertas inteligentes (F5)
 */
export class AlertaService {
  constructor() {
    this.analiseService = new AnaliseService();
  }

  /**
   * Gerar alertas baseados na análise da carteira
   */
  async gerarAlertas(userId) {
    const analise = await this.analiseService.analisarCarteira(userId);
    const alertas = [];

    // Alerta de score baixo
    if (analise.score < 60) {
      alertas.push({
        tipo: 'risco',
        mensagem: `Sua carteira está desalinhada com seu perfil ${analise.perfil}. Score de saúde: ${analise.score}/100`,
        severidade: analise.score < 40 ? 'critical' : 'warning',
        conteudoEducativo: 'diversificacao'
      });
    }

    // Alertas de desalinhamento por tipo
    analise.desalinhamentos.forEach(d => {
      if (d.status !== 'ok') {
        const diferenca = Math.abs(parseFloat(d.diferenca));
        if (diferenca > 20) {
          alertas.push({
            tipo: 'diversificacao',
            mensagem: `${this.formatarTipo(d.tipo)}: ${d.status === 'acima' ? 'Concentração excessiva' : 'Exposição insuficiente'} (${diferenca.toFixed(1)}% de diferença)`,
            severidade: diferenca > 30 ? 'critical' : 'warning',
            conteudoEducativo: 'tipos_ativos'
          });
        }
      }
    });

    // Salvar alertas no banco
    for (const alerta of alertas) {
      await this.criarAlerta(userId, alerta);
    }

    return alertas;
  }

  /**
   * Criar alerta no banco de dados
   */
  async criarAlerta(userId, alerta) {
    const id = randomUUID();
    
    await sql`
      INSERT INTO alertas (id, usuario_id, tipo, mensagem, severidade)
      VALUES (${id}, ${userId}, ${alerta.tipo}, ${alerta.mensagem}, ${alerta.severidade})
    `;
    
    return id;
  }

  /**
   * Listar alertas do usuário
   */
  async listarAlertas(userId, apenasNaoLidos = false) {
    const result = apenasNaoLidos
      ? await sql`SELECT * FROM alertas WHERE usuario_id = ${userId} AND lido = false ORDER BY data_criacao DESC`
      : await sql`SELECT * FROM alertas WHERE usuario_id = ${userId} ORDER BY data_criacao DESC LIMIT 50`;
    
    return result;
  }

  /**
   * Marcar alerta como lido
   */
  async marcarComoLido(alertaId, userId) {
    await sql`
      UPDATE alertas
      SET lido = true
      WHERE id = ${alertaId} AND usuario_id = ${userId}
    `;
    
    return true;
  }

  formatarTipo(tipo) {
    const tipos = {
      renda_fixa: 'Renda Fixa',
      acao: 'Ações',
      fii: 'Fundos Imobiliários',
      cripto: 'Criptomoedas',
      outros: 'Outros'
    };
    return tipos[tipo] || tipo;
  }
}
