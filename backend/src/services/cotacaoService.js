/**
 * Service para integração com APIs de cotações
 * Suporta Finnhub e Alpha Vantage
 */
export class CotacaoService {
  constructor() {
    this.finnhubKey = process.env.FINNHUB_API_KEY;
    this.alphaVantageKey = process.env.ALPHAVANTAGE_API_KEY;
    this.cache = new Map(); // Cache simples em memória
    this.cacheTTL = 5 * 60 * 1000; // 5 minutos
  }

  /**
   * Obter cotação atual de um ativo
   */
  async obterCotacao(ticker) {
    // Verificar cache
    const cached = this.cache.get(ticker);
    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.data;
    }

    let cotacao;

    // Tentar Finnhub primeiro
    if (this.finnhubKey) {
      cotacao = await this.obterCotacaoFinnhub(ticker);
    } 
    // Fallback para Alpha Vantage
    else if (this.alphaVantageKey) {
      cotacao = await this.obterCotacaoAlphaVantage(ticker);
    }
    // Simulação se nenhuma API configurada
    else {
      cotacao = this.simularCotacao(ticker);
    }

    // Salvar no cache
    this.cache.set(ticker, {
      data: cotacao,
      timestamp: Date.now()
    });

    return cotacao;
  }

  /**
   * Obter cotação via Finnhub
   */
  async obterCotacaoFinnhub(ticker) {
    try {
      const response = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${this.finnhubKey}`
      );
      
      if (!response.ok) {
        throw new Error('Erro ao buscar cotação no Finnhub');
      }

      const data = await response.json();
      
      return {
        ticker,
        preco: data.c, // current price
        variacao: data.dp, // percent change
        dataHora: new Date(data.t * 1000).toISOString(),
        fonte: 'Finnhub'
      };
    } catch (error) {
      console.error('Erro Finnhub:', error);
      return this.simularCotacao(ticker);
    }
  }

  /**
   * Obter cotação via Alpha Vantage
   */
  async obterCotacaoAlphaVantage(ticker) {
    try {
      const response = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=${this.alphaVantageKey}`
      );
      
      if (!response.ok) {
        throw new Error('Erro ao buscar cotação no Alpha Vantage');
      }

      const data = await response.json();
      const quote = data['Global Quote'];
      
      return {
        ticker,
        preco: parseFloat(quote['05. price']),
        variacao: parseFloat(quote['10. change percent'].replace('%', '')),
        dataHora: new Date().toISOString(),
        fonte: 'Alpha Vantage'
      };
    } catch (error) {
      console.error('Erro Alpha Vantage:', error);
      return this.simularCotacao(ticker);
    }
  }

  /**
   * Simular cotação (quando nenhuma API está configurada)
   */
  simularCotacao(ticker) {
    // Preços base simulados
    const precosBase = {
      'PETR4': 35.50,
      'VALE3': 68.20,
      'ITUB4': 28.90,
      'BBDC4': 15.40,
      'ABEV3': 12.80,
      'BBAS3': 48.50
    };

    const precoBase = precosBase[ticker] || 50.00;
    const variacao = (Math.random() - 0.5) * 5; // -2.5% a +2.5%
    const preco = precoBase * (1 + variacao / 100);

    return {
      ticker,
      preco: parseFloat(preco.toFixed(2)),
      variacao: parseFloat(variacao.toFixed(2)),
      dataHora: new Date().toISOString(),
      fonte: 'Simulação'
    };
  }

  /**
   * Obter cotações de múltiplos ativos
   */
  async obterCotacoes(tickers) {
    const cotacoes = await Promise.all(
      tickers.map(ticker => this.obterCotacao(ticker))
    );
    
    return cotacoes;
  }

  /**
   * Obter histórico de preços (simplificado)
   */
  async obterHistorico(ticker, dataInicio, dataFim) {
    // Implementação simplificada - retorna dados simulados
    const dias = Math.floor((new Date(dataFim) - new Date(dataInicio)) / (1000 * 60 * 60 * 24));
    const historico = [];
    
    const cotacaoAtual = await this.obterCotacao(ticker);
    let preco = cotacaoAtual.preco;

    for (let i = dias; i >= 0; i--) {
      const data = new Date(dataFim);
      data.setDate(data.getDate() - i);
      
      // Simular variação diária
      const variacao = (Math.random() - 0.5) * 3;
      preco *= (1 + variacao / 100);
      
      historico.push({
        data: data.toISOString().split('T')[0],
        preco: parseFloat(preco.toFixed(2))
      });
    }

    return historico;
  }

  /**
   * Limpar cache
   */
  limparCache() {
    this.cache.clear();
  }
}
