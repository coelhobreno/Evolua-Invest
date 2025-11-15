import { AtivoRepository } from '../repositories/ativoRepository.js';
import { TransacaoRepository } from '../repositories/transacaoRepository.js';

/**
 * Service para dashboard com KPIs e gráficos
 */
export class DashboardService {
  constructor() {
    this.ativoRepository = new AtivoRepository();
    this.transacaoRepository = new TransacaoRepository();
  }

  /**
   * Obter dados completos do dashboard
   */
  async getDashboard(userId) {
    const [kpis, distribuicao, evolucao, ultimasTransacoes] = await Promise.all([
      this.getKPIs(userId),
      this.getDistribuicao(userId),
      this.getEvolucaoPatrimonio(userId),
      this.getUltimasTransacoes(userId)
    ]);

    return {
      kpis,
      distribuicao,
      evolucao,
      ultimasTransacoes
    };
  }

  /**
   * Calcular KPIs principais
   */
  async getKPIs(userId) {
    const patrimonioTotal = await this.ativoRepository.getPatrimonioTotal(userId);
    const carteira = await this.ativoRepository.getCarteira(userId);
    const estatisticas = await this.transacaoRepository.getEstatisticas(userId);

    const totalInvestido = parseFloat(estatisticas.total_investido || 0);
    const totalVendido = parseFloat(estatisticas.total_vendido || 0);
    const investimentoLiquido = totalInvestido - totalVendido;
    
    const rentabilidade = investimentoLiquido > 0 
      ? ((patrimonioTotal - investimentoLiquido) / investimentoLiquido) * 100 
      : 0;

    return {
      patrimonioTotal: patrimonioTotal.toFixed(2),
      totalAtivos: carteira.length,
      totalTransacoes: parseInt(estatisticas.total_transacoes || 0),
      rentabilidade: rentabilidade.toFixed(2),
      investimentoLiquido: investimentoLiquido.toFixed(2)
    };
  }

  /**
   * Obter distribuição de ativos por tipo (para Pie Chart)
   */
  async getDistribuicao(userId) {
    const distribuicao = await this.ativoRepository.getDistribuicao(userId);
    
    return distribuicao.map(item => ({
      tipo: this.formatarTipoAtivo(item.tipo_ativo),
      valor: parseFloat(item.valor_total).toFixed(2),
      percentual: 0 // Será calculado no frontend
    }));
  }

  /**
   * Obter evolução do patrimônio (para Area Chart)
   */
  async getEvolucaoPatrimonio(userId) {
    // Buscar todas as transações ordenadas por data
    const transacoes = await this.transacaoRepository.findByUser(userId, 1000, 0);
    
    // Calcular patrimônio acumulado por data
    const evolucao = [];
    let patrimonioAcumulado = 0;
    const ativosPorData = {};

    // Ordenar por data crescente
    const transacoesOrdenadas = transacoes.sort((a, b) => 
      new Date(a.data_transacao) - new Date(b.data_transacao)
    );

    for (const transacao of transacoesOrdenadas) {
      const data = new Date(transacao.data_transacao).toISOString().split('T')[0];
      const ticker = transacao.ticker;
      
      if (!ativosPorData[ticker]) {
        ativosPorData[ticker] = { quantidade: 0, precoMedio: 0 };
      }

      if (transacao.tipo === 'compra') {
        const novaQuantidade = ativosPorData[ticker].quantidade + parseFloat(transacao.quantidade);
        const valorTotal = (ativosPorData[ticker].quantidade * ativosPorData[ticker].precoMedio) + 
                          (parseFloat(transacao.quantidade) * parseFloat(transacao.preco_unitario));
        ativosPorData[ticker].precoMedio = valorTotal / novaQuantidade;
        ativosPorData[ticker].quantidade = novaQuantidade;
      } else {
        ativosPorData[ticker].quantidade -= parseFloat(transacao.quantidade);
      }

      // Calcular patrimônio total nesta data
      patrimonioAcumulado = Object.values(ativosPorData).reduce((total, ativo) => 
        total + (ativo.quantidade * ativo.precoMedio), 0
      );

      evolucao.push({
        data,
        patrimonio: patrimonioAcumulado.toFixed(2)
      });
    }

    // Agrupar por mês para simplificar o gráfico
    return this.agruparPorMes(evolucao);
  }

  /**
   * Agrupar evolução por mês
   */
  agruparPorMes(evolucao) {
    const porMes = {};
    
    evolucao.forEach(item => {
      const mes = item.data.substring(0, 7); // YYYY-MM
      porMes[mes] = item.patrimonio;
    });

    return Object.entries(porMes).map(([mes, patrimonio]) => ({
      mes,
      patrimonio
    }));
  }

  /**
   * Obter últimas transações
   */
  async getUltimasTransacoes(userId) {
    const transacoes = await this.transacaoRepository.findByUser(userId, 10, 0);
    
    return transacoes.map(t => ({
      id: t.id,
      ticker: t.ticker,
      tipo: t.tipo,
      quantidade: parseFloat(t.quantidade),
      precoUnitario: parseFloat(t.preco_unitario),
      valorTotal: (parseFloat(t.quantidade) * parseFloat(t.preco_unitario)).toFixed(2),
      data: t.data_transacao,
      corretora: t.corretora
    }));
  }

  /**
   * Formatar tipo de ativo para exibição
   */
  formatarTipoAtivo(tipo) {
    const tipos = {
      acao: 'Ações',
      fii: 'Fundos Imobiliários',
      renda_fixa: 'Renda Fixa',
      cripto: 'Criptomoedas',
      outros: 'Outros'
    };
    return tipos[tipo] || tipo;
  }
}
