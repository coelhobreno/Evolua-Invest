import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { perfilRiscoAPI } from '../../services/api';
import { Container, Card, Progress, ProgressBar, Question, Options, Option, Title } from './styles';
import { ChevronRight } from 'lucide-react';

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const response = await perfilRiscoAPI.getQuestionario();
      setQuestions(response.data.data || []);
    } catch (error) {
      console.error('Erro ao carregar questionário:', error);
    }
  };

  const handleAnswer = async (questionId: number, value: number) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Enviar respostas
      try {
        const respostas = Object.entries(newAnswers).map(([id, valor]) => ({
          id: parseInt(id),
          valor
        }));
        await perfilRiscoAPI.processar(respostas);
        navigate('/hub');
      } catch (error) {
        console.error('Erro ao processar perfil:', error);
      }
    }
  };

  if (questions.length === 0) return <Container><p>Carregando...</p></Container>;

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <Container>
      <Card>
        <Title>Descubra seu Perfil de Investidor</Title>
        <Progress>
          <ProgressBar width={progress} />
        </Progress>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Questão {currentStep + 1} de {questions.length}
        </p>
        <Question>{currentQuestion.pergunta}</Question>
        <Options>
          {currentQuestion.opcoes?.map((opcao: any, index: number) => (
            <Option key={index} onClick={() => handleAnswer(currentQuestion.id, opcao.valor)}>
              {opcao.texto}
              <ChevronRight size={20} />
            </Option>
          ))}
        </Options>
      </Card>
    </Container>
  );
};

export default Onboarding;
