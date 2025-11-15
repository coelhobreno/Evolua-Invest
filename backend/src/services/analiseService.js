import { AtivoRepository } from '../repositories/ativoRepository.js';
import { PerfilRiscoRepository } from '../repositories/perfilRiscoRepository.js';

/**
 * Service para análise de saúde da carteira (F4)
 */
export class AnaliseService {
  constructor() {
    this.ativoRepository = new AtivoRepository();
    this.perfilRepository = new PerfilRiscoRepository();
  }

  /**
   * Analisar saúde da carteira
   */
  async analisarCarteira(userId) {
    const [carteira, perfil] = await Promise.all([
      this.ativoRepository.getCarteira(userId),
      this.perfilRepository.obterPerfil(userId)
    ]);

    if (!perfil || !perfil.perfil_risco) {
      throw new Error('Complete o questionário de perfil de risco primeiro');
    }

    const alocacaoAtual = this.calcularAlocacaoAtual(carteira);
    const alocacaoIdeal = this.perfilRepository.getAlocacaoIdeal(perfil.perfil_risco);
    const desalinhamentos = this.calcularDesalinhamentos(alocacaoAtual, alocacaoIdeal);
    const score = this.calcularScore(desalinhamentos);
    const diagnostico = this.gerarDiagnostico(score, desalinhamentos, perfil.perfil_risco);

    return {
      score,
      perfil: perfil.perfil_risco,
      alocacaoAtual,
      alocacaoIdeal,
      desalinhamentos,
      diagnostico
    };
  }

  /**
   * Calcular alocação atual por tipo de ativo
   */
  calcularAlocacaoAtual(carteira) {
    const total = carteira.reduce((sum, ativo) => 
      sum + (parseFloat(ativo.quantidade) * parseFloat(ativo.preco_medio)), 0
    );

    const alocacao = {
      renda_fixa: 0,
      acao: 0,
      fii: 0,
      cripto: 0,
      outros: 0
    };

    carteira.forEach(ativo => {
      const valor = parseFloat(ativo.quantidade) * parseFloat(ativo.preco_medio);
      const percentual = (valor / total) * 100;
      alocacao[ativo.tipo_ativo] = (alocacao[ativo.tipo_ativo] || 0) + percentual;
    });

    return alocacao;
  }

  /**
   * Calcular desalinhamentos entre alocação atual e ideal
   */
  calcularDesalinhamentos(alocacaoAtual, alocacaoIdeal) {
    const desalinhamentos = [];

    Object.keys(alocacaoIdeal).forEach(tipo => {
      const atual = alocacaoAtual[tipo] || 0;
      const ideal = alocacaoIdeal[tipo];
      const diferenca = atual - ideal;

      desalinhamentos.push({
        tipo,
        atual: atual.toFixed(2),
        ideal: ideal.toFixed(2),
        diferenca: diferenca.toFixed(2),
        status: Math.abs(diferenca) <= 10 ? 'ok' : (diferenca > 0 ? 'acima' : 'abaixo')
      });
    });

    return desalinhamentos;
  }

  /**
   * Calcular score de saúde (0-100)
   */
  calcularScore(desalinhamentos) {
    const penalidades = desalinhamentos.reduce((total, d) => {
      const diferenca = Math.abs(parseFloat(d.diferenca));
      return total + (diferenca > 10 ? diferenca - 10 : 0);
    }, 0);

    const score = Math.max(0, 100 - penalidades);
    return Math.round(score);
  }

  /**
   * Gerar diagnóstico textual
   */
  gerarDiagnostico(score, desalinhamentos, perfil) {
    const problemas = desalinhamentos.filter(d => d.status !== 'ok');
    
    let diagnostico = {
      resumo: '',
      nivel: '',
      recomendacoes: []
    };

    if (score >= 80) {
      diagnostico.nivel = 'excelente';
      diagnostico.resumo = `Parabéns! Sua carteira está muito bem alinhada com seu perfil ${perfil}.`;
      diagnostico.recomendacoes = ['Continue monitorando sua carteira regularmente'];
    } else if (score >= 60) {
      diagnostico.nivel = 'bom';
      diagnostico.resumo = `Sua carteira está razoavelmente alinhada com seu perfil ${perfil}, mas há espaço para melhorias.`;
      diagnostico.recomendacoes = problemas.map(p => 
        `Ajustar ${this.formatarTipo(p.tipo)}: ${p.status === 'acima' ? 'reduzir' : 'aumentar'} exposição`
      );
    } else if (score >= 40) {
      diagnostico.nivel = 'atencao';
      diagnostico.resumo = `Atenção! Sua carteira apresenta desalinhamentos significativos com seu perfil ${perfil}.`;
      diagnostico.recomendacoes = problemas.map(p => 
        `URGENTE: ${this.formatarTipo(p.tipo)} está ${Math.abs(parseFloat(p.diferenca)).toFixed(1)}% ${p.status === 'acima' ? 'acima' : 'abaixo'} do ideal`
      );
    } else {
      diagnostico.nivel = 'critico';
      diagnostico.resumo = `CRÍTICO! Sua carteira está muito desalinhada com seu perfil ${perfil}. Rebalanceamento urgente necessário!`;
      diagnostico.recomendacoes = problemas.map(p => 
        `CRÍTICO: ${this.formatarTipo(p.tipo)} precisa de ajuste imediato`
      );
    }

    return diagnostico;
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
