import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analiseAPI } from '../../services/api';
import { Container, Header, Title, BackButton, ScoreCard, Score, ScoreLabel, AlertsList, AlertItem } from './styles';
import { ArrowLeft } from 'lucide-react';

const Analysis: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    try {
      const response = await analiseAPI.analisarCarteira();
      setData(response.data.data);
    } catch (error) {
      console.error('Erro ao carregar análise:', error);
    }
  };

  if (!data) return <Container><p>Carregando...</p></Container>;

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/hub')}>
          <ArrowLeft size={20} />
          Voltar
        </BackButton>
        <Title>Análise da Carteira</Title>
      </Header>

      <ScoreCard>
        <Score>{data.score || 0}</Score>
        <ScoreLabel>Score de Saúde</ScoreLabel>
        <p>{data.diagnostico}</p>
      </ScoreCard>

      <AlertsList>
        <h3>Recomendações</h3>
        {data.recomendacoes?.map((rec: string, index: number) => (
          <AlertItem key={index}>{rec}</AlertItem>
        ))}
      </AlertsList>
    </Container>
  );
};

export default Analysis;
