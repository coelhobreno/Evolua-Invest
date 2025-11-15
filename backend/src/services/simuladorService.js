import { sql } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Service para simulador de metas e backtesting (F6)
 */
export class SimuladorService {
  /**
   * Simular projeção futura
   */
  async simularProjecao(userId, parametros) {
    const { valorInicial, aporteMensal, prazoMeses, taxaRetornoAnual } = parametros;

    // Validações
    if (!valorInicial || !aporteMensal || !prazoMeses || !taxaRetornoAnual) {
      throw new Error('Parâmetros obrigatórios: valorInicial, aporteMensal, prazoMeses, taxaRetornoAnual');
    }

    // Calcular cenários
    const taxaMensal = taxaRetornoAnual / 12 / 100;
    
    const cenarios = {
      pessimista: this.calcularProjecao(valorInicial, aporteMensal, prazoMeses, taxaMensal * 0.5),
      moderado: this.calcularProjecao(valorInicial, aporteMensal, prazoMeses, taxaMensal),
      otimista: this.calcularProjecao(valorInicial, aporteMensal, prazoMeses, taxaMensal * 1.5)
    };

    // Salvar simulação
    const simulacaoId = await this.salvarSimulacao(userId, 'meta_futura', parametros, cenarios);

    return {
      id: simulacaoId,
      parametros,
      cenarios
    };
  }

  /**
   * Calcular projeção mês a mês
   */
  calcularProjecao(valorInicial, aporteMensal, prazoMeses, taxaMensal) {
    const evolucao = [];
    let saldo = valorInicial;
    let totalAportado = valorInicial;

    for (let mes = 0; mes <= prazoMeses; mes++) {
      if (mes > 0) {
        saldo += aporteMensal;
        totalAportado += aporteMensal;
        saldo *= (1 + taxaMensal);
      }

      evolucao.push({
        mes,
        saldo: saldo.toFixed(2),
        totalAportado: totalAportado.toFixed(2),
        rendimento: (saldo - totalAportado).toFixed(2)
      });
    }

    return {
      valorFinal: saldo.toFixed(2),
      totalAportado: totalAportado.toFixed(2),
      rendimentoTotal: (saldo - totalAportado).toFixed(2),
      rentabilidade: ((saldo - totalAportado) / totalAportado * 100).toFixed(2),
      evolucao: evolucao.filter((_, i) => i % 6 === 0 || i === prazoMeses) // A cada 6 meses
    };
  }

  /**
   * Simular backtesting
   */
  async simularBacktesting(userId, parametros) {
    const { ticker, valorInvestido, dataInicio, dataFim, tipoAtivo } = parametros;

    // Validações
    if (!ticker || !valorInvestido || !dataInicio || !dataFim) {
      throw new Error('Parâmetros obrigatórios: ticker, valorInvestido, dataInicio, dataFim');
    }

    // Simulação simplificada (sem API externa por enquanto)
    // Retorno médio histórico estimado por tipo de ativo
    const retornosEstimados = {
      acao: 12, // 12% ao ano
      fii: 8,   // 8% ao ano
      renda_fixa: 6, // 6% ao ano
      cripto: 20, // 20% ao ano (alta volatilidade)
      outros: 8
    };

    const taxaAnual = retornosEstimados[tipoAtivo] || 10;
    const anos = (new Date(dataFim) - new Date(dataInicio)) / (1000 * 60 * 60 * 24 * 365);
    const valorFinal = valorInvestido * Math.pow(1 + (taxaAnual / 100), anos);
    const rendimento = valorFinal - valorInvestido;

    const resultado = {
      ticker,
      valorInvestido: valorInvestido.toFixed(2),
      valorFinal: valorFinal.toFixed(2),
      rendimento: rendimento.toFixed(2),
      rentabilidade: ((rendimento / valorInvestido) * 100).toFixed(2),
      periodo: `${dataInicio} a ${dataFim}`,
      anos: anos.toFixed(1),
      observacao: 'Simulação baseada em retorno médio histórico estimado'
    };

    // Salvar simulação
    const simulacaoId = await this.salvarSimulacao(userId, 'backtesting', parametros, resultado);

    return {
      id: simulacaoId,
      resultado
    };
  }

  /**
   * Salvar simulação no banco
   */
  async salvarSimulacao(userId, tipo, parametros, resultado) {
    const id = randomUUID();
    
    await sql`
      INSERT INTO simulacoes (id, usuario_id, tipo, parametros, resultado)
      VALUES (${id}, ${userId}, ${tipo}, ${JSON.stringify(parametros)}, ${JSON.stringify(resultado)})
    `;
    
    return id;
  }

  /**
   * Listar simulações do usuário
   */
  async listarSimulacoes(userId) {
    const result = await sql`
      SELECT * FROM simulacoes
      WHERE usuario_id = ${userId}
      ORDER BY data_criacao DESC
      LIMIT 20
    `;
    
    return result;
  }
}
