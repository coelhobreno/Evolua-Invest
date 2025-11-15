import pdfParse from 'pdf-parse';
import csv from 'csv-parser';
import fs from 'fs';
import { TransacaoService } from './transacaoService.js';

/**
 * Service para upload e parser de arquivos PDF/CSV
 */
export class UploadService {
  constructor() {
    this.transacaoService = new TransacaoService();
  }

  /**
   * Processar arquivo PDF
   */
  async processarPDF(filePath, userId) {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    
    // Parser simplificado para extratos da B3
    const transacoes = this.parsearExtratoPDF(pdfData.text);
    
    // Importar transações
    const resultado = await this.importarTransacoes(userId, transacoes);
    
    // Limpar arquivo temporário
    fs.unlinkSync(filePath);
    
    return resultado;
  }

  /**
   * Processar arquivo CSV
   */
  async processarCSV(filePath, userId) {
    return new Promise((resolve, reject) => {
      const transacoes = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => {
          const transacao = this.parsearLinhaCSV(row);
          if (transacao) {
            transacoes.push(transacao);
          }
        })
        .on('end', async () => {
          try {
            const resultado = await this.importarTransacoes(userId, transacoes);
            fs.unlinkSync(filePath);
            resolve(resultado);
          } catch (error) {
            reject(error);
          }
        })
        .on('error', reject);
    });
  }

  /**
   * Parser simplificado de extrato PDF
   */
  parsearExtratoPDF(texto) {
    const transacoes = [];
    const linhas = texto.split('\n');
    
    // Padrão simplificado: buscar linhas com ticker, quantidade e preço
    // Exemplo: "PETR4 C 100 25.50 2024-01-15"
    const padraoTransacao = /([A-Z]{4}\d{1,2})\s+(C|V)\s+(\d+)\s+([\d,\.]+)\s+(\d{4}-\d{2}-\d{2})/;
    
    linhas.forEach(linha => {
      const match = linha.match(padraoTransacao);
      if (match) {
        transacoes.push({
          ticker: match[1],
          tipo: match[2] === 'C' ? 'compra' : 'venda',
          quantidade: parseFloat(match[3]),
          precoUnitario: parseFloat(match[4].replace(',', '.')),
          dataTransacao: match[5],
          tipoAtivo: 'acao'
        });
      }
    });
    
    return transacoes;
  }

  /**
   * Parser de linha CSV
   */
  parsearLinhaCSV(row) {
    // Formato esperado: ticker,tipo,quantidade,preco,data,corretora
    try {
      return {
        ticker: row.ticker || row.Ticker,
        tipo: (row.tipo || row.Tipo).toLowerCase(),
        quantidade: parseFloat(row.quantidade || row.Quantidade),
        precoUnitario: parseFloat(row.preco || row.Preco || row.preco_unitario),
        dataTransacao: row.data || row.Data || row.data_transacao,
        corretora: row.corretora || row.Corretora || null,
        tipoAtivo: row.tipo_ativo || row.TipoAtivo || 'acao'
      };
    } catch (error) {
      console.error('Erro ao parsear linha CSV:', error);
      return null;
    }
  }

  /**
   * Importar múltiplas transações
   */
  async importarTransacoes(userId, transacoes) {
    const sucesso = [];
    const erros = [];
    
    for (const transacao of transacoes) {
      try {
        const resultado = await this.transacaoService.registrarTransacao(userId, transacao);
        sucesso.push(resultado);
      } catch (error) {
        erros.push({
          transacao,
          erro: error.message
        });
      }
    }
    
    return {
      total: transacoes.length,
      sucesso: sucesso.length,
      erros: erros.length,
      detalhes: { sucesso, erros }
    };
  }
}
