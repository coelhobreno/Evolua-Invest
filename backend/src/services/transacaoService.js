import { TransacaoRepository } from '../repositories/transacaoRepository.js';
import { AtivoRepository } from '../repositories/ativoRepository.js';

/**
 * Service para lógica de negócios de transações
 */
export class TransacaoService {
  constructor() {
    this.transacaoRepository = new TransacaoRepository();
    this.ativoRepository = new AtivoRepository();
  }

  /**
   * Registrar nova transação e atualizar carteira
   */
  async registrarTransacao(userId, dadosTransacao) {
    const { ticker, tipo, quantidade, precoUnitario, dataTransacao, corretora, taxa, observacoes, tipoAtivo } = dadosTransacao;

    // Validações
    if (!ticker || !tipo || !quantidade || !precoUnitario || !dataTransacao || !tipoAtivo) {
      throw new Error('Campos obrigatórios: ticker, tipo, quantidade, precoUnitario, dataTransacao, tipoAtivo');
    }

    if (!['compra', 'venda'].includes(tipo)) {
      throw new Error('Tipo deve ser "compra" ou "venda"');
    }

    if (quantidade <= 0 || precoUnitario <= 0) {
      throw new Error('Quantidade e preço devem ser maiores que zero');
    }

    // Criar transação
    const transacao = await this.transacaoRepository.create(userId, {
      ticker,
      tipo,
      quantidade,
      precoUnitario,
      dataTransacao,
      corretora,
      taxa,
      observacoes
    });

    // Atualizar carteira consolidada
    await this.atualizarCarteira(userId, ticker, tipo, quantidade, precoUnitario, tipoAtivo);

    return transacao;
  }

  /**
   * Atualizar carteira após transação
   */
  async atualizarCarteira(userId, ticker, tipo, quantidade, precoUnitario, tipoAtivo) {
    const ativoExistente = await this.ativoRepository.findByTicker(userId, ticker);

    if (tipo === 'compra') {
      if (ativoExistente) {
        // Recalcular preço médio
        const quantidadeTotal = parseFloat(ativoExistente.quantidade) + quantidade;
        const valorTotal = (parseFloat(ativoExistente.quantidade) * parseFloat(ativoExistente.preco_medio)) + 
                          (quantidade * precoUnitario);
        const novoPrecoMedio = valorTotal / quantidadeTotal;

        await this.ativoRepository.upsert(userId, {
          ticker,
          quantidade: quantidadeTotal,
          precoMedio: novoPrecoMedio,
          tipoAtivo: ativoExistente.tipo_ativo
        });
      } else {
        // Criar novo ativo
        await this.ativoRepository.upsert(userId, {
          ticker,
          quantidade,
          precoMedio: precoUnitario,
          tipoAtivo
        });
      }
    } else if (tipo === 'venda') {
      if (!ativoExistente) {
        throw new Error('Não é possível vender um ativo que você não possui');
      }

      const novaQuantidade = parseFloat(ativoExistente.quantidade) - quantidade;

      if (novaQuantidade < 0) {
        throw new Error('Quantidade de venda maior que a quantidade possuída');
      }

      if (novaQuantidade === 0) {
        // Remover ativo da carteira
        await this.ativoRepository.delete(userId, ticker);
      } else {
        // Atualizar quantidade (mantém preço médio)
        await this.ativoRepository.upsert(userId, {
          ticker,
          quantidade: novaQuantidade,
          precoMedio: parseFloat(ativoExistente.preco_medio),
          tipoAtivo: ativoExistente.tipo_ativo
        });
      }
    }
  }

  /**
   * Listar transações do usuário
   */
  async listarTransacoes(userId, limit = 50, offset = 0) {
    return await this.transacaoRepository.findByUser(userId, limit, offset);
  }

  /**
   * Obter carteira consolidada
   */
  async obterCarteira(userId) {
    const carteira = await this.ativoRepository.getCarteira(userId);
    const distribuicao = await this.ativoRepository.getDistribuicao(userId);
    const patrimonioTotal = await this.ativoRepository.getPatrimonioTotal(userId);

    return {
      ativos: carteira,
      distribuicao,
      patrimonioTotal
    };
  }

  /**
   * Deletar transação
   */
  async deletarTransacao(userId, transacaoId) {
    const transacao = await this.transacaoRepository.findById(transacaoId, userId);
    
    if (!transacao) {
      throw new Error('Transação não encontrada');
    }

    // Reverter operação na carteira
    const tipoReverso = transacao.tipo === 'compra' ? 'venda' : 'compra';
    await this.atualizarCarteira(
      userId,
      transacao.ticker,
      tipoReverso,
      parseFloat(transacao.quantidade),
      parseFloat(transacao.preco_unitario),
      transacao.tipo_ativo || 'acao'
    );

    // Deletar transação
    await this.transacaoRepository.delete(transacaoId, userId);

    return true;
  }

  /**
   * Obter estatísticas
   */
  async obterEstatisticas(userId) {
    return await this.transacaoRepository.getEstatisticas(userId);
  }
}
