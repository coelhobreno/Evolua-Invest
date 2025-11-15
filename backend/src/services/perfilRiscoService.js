import { PerfilRiscoRepository } from '../repositories/perfilRiscoRepository.js';

/**
 * Service para lógica de negócios do perfil de risco
 */
export class PerfilRiscoService {
  constructor() {
    this.perfilRepository = new PerfilRiscoRepository();
  }

  /**
   * Questionário de perfil de risco
   */
  getQuestionario() {
    return [
      {
        id: 1,
        pergunta: 'Qual é o seu objetivo principal ao investir?',
        opcoes: [
          { valor: 1, texto: 'Preservar meu capital, evitando perdas' },
          { valor: 2, texto: 'Equilibrar segurança e crescimento moderado' },
          { valor: 3, texto: 'Maximizar ganhos, mesmo com maior risco' }
        ]
      },
      {
        id: 2,
        pergunta: 'Por quanto tempo você pretende manter seus investimentos?',
        opcoes: [
          { valor: 1, texto: 'Menos de 2 anos' },
          { valor: 2, texto: 'Entre 2 e 5 anos' },
          { valor: 3, texto: 'Mais de 5 anos' }
        ]
      },
      {
        id: 3,
        pergunta: 'Como você reagiria se seus investimentos perdessem 20% do valor em um mês?',
        opcoes: [
          { valor: 1, texto: 'Venderia tudo imediatamente para evitar mais perdas' },
          { valor: 2, texto: 'Ficaria preocupado, mas manteria os investimentos' },
          { valor: 3, texto: 'Aproveitaria para comprar mais ativos em baixa' }
        ]
      },
      {
        id: 4,
        pergunta: 'Qual percentual do seu patrimônio você está disposto a investir em ativos de maior risco?',
        opcoes: [
          { valor: 1, texto: 'Menos de 20%' },
          { valor: 2, texto: 'Entre 20% e 50%' },
          { valor: 3, texto: 'Mais de 50%' }
        ]
      },
      {
        id: 5,
        pergunta: 'Qual é o seu nível de conhecimento sobre investimentos?',
        opcoes: [
          { valor: 1, texto: 'Iniciante - Conheço pouco sobre investimentos' },
          { valor: 2, texto: 'Intermediário - Tenho conhecimento básico' },
          { valor: 3, texto: 'Avançado - Tenho experiência e conhecimento sólido' }
        ]
      },
      {
        id: 6,
        pergunta: 'Você possui uma reserva de emergência (6 meses de despesas)?',
        opcoes: [
          { valor: 1, texto: 'Não, ainda estou construindo' },
          { valor: 2, texto: 'Parcialmente' },
          { valor: 3, texto: 'Sim, tenho reserva completa' }
        ]
      }
    ];
  }

  /**
   * Calcular perfil baseado nas respostas
   */
  calcularPerfil(respostas) {
    const pontuacao = respostas.reduce((total, resposta) => total + resposta.valor, 0);
    const media = pontuacao / respostas.length;

    if (media <= 1.5) {
      return {
        perfil: 'conservador',
        descricao: 'Você prioriza a segurança e preservação do capital, preferindo investimentos de menor risco.',
        caracteristicas: [
          'Baixa tolerância a perdas',
          'Preferência por renda fixa',
          'Foco em preservação de capital',
          'Investimentos de curto a médio prazo'
        ]
      };
    } else if (media <= 2.5) {
      return {
        perfil: 'moderado',
        descricao: 'Você busca equilibrar segurança e crescimento, aceitando riscos moderados.',
        caracteristicas: [
          'Tolerância moderada a riscos',
          'Diversificação entre renda fixa e variável',
          'Busca por crescimento consistente',
          'Investimentos de médio a longo prazo'
        ]
      };
    } else {
      return {
        perfil: 'arrojado',
        descricao: 'Você aceita riscos maiores em busca de retornos mais altos no longo prazo.',
        caracteristicas: [
          'Alta tolerância a riscos',
          'Foco em renda variável',
          'Busca por máxima rentabilidade',
          'Investimentos de longo prazo'
        ]
      };
    }
  }

  /**
   * Processar questionário e salvar perfil
   */
  async processarQuestionario(userId, respostas) {
    // Validar respostas
    if (!respostas || respostas.length !== 6) {
      throw new Error('Questionário incompleto. Responda todas as 6 perguntas.');
    }

    // Calcular perfil
    const resultado = this.calcularPerfil(respostas);

    // Salvar no banco
    const user = await this.perfilRepository.salvarRespostas(
      userId,
      respostas,
      resultado.perfil
    );

    return {
      user,
      resultado
    };
  }

  /**
   * Obter perfil do usuário
   */
  async obterPerfil(userId) {
    const perfil = await this.perfilRepository.obterPerfil(userId);
    
    if (!perfil || !perfil.perfil_risco) {
      return null;
    }

    const alocacaoIdeal = this.perfilRepository.getAlocacaoIdeal(perfil.perfil_risco);

    return {
      perfil: perfil.perfil_risco,
      alocacaoIdeal,
      respostas: perfil.questionario_respostas
    };
  }
}
