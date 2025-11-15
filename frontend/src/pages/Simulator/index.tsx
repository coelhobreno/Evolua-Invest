import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { simuladorAPI } from '../../services/api';
import {
  Container,
  Header,
  Title,
  BackButton,
  TabsContainer,
  Tab,
  Content,
  Form,
  InputGroup,
  Label,
  Input,
  ResultCard,
  ResultTitle,
  ResultValue,
  ResultsGrid,
  ScenarioCard,
  ScenarioTitle,
  ScenarioValue
} from './styles';
import { ArrowLeft, TrendingUp, History } from 'lucide-react';
import Button from '../../components/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Simulator: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'projecao' | 'backtesting'>('projecao');
  
  const [valorInicial, setValorInicial] = useState('');
  const [aporteMensal, setAporteMensal] = useState('');
  const [prazoMeses, setPrazoMeses] = useState('');
  const [taxaRetorno, setTaxaRetorno] = useState('');
  const [resultadoProjecao, setResultadoProjecao] = useState<any>(null);

  const [ticker, setTicker] = useState('');
  const [valorInvestido, setValorInvestido] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [tipoAtivo, setTipoAtivo] = useState('acao');
  const [resultadoBacktest, setResultadoBacktest] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const handleProjecao = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await simuladorAPI.projecao({
        valorInicial: parseFloat(valorInicial),
        aporteMensal: parseFloat(aporteMensal),
        prazoMeses: parseInt(prazoMeses),
        taxaRetornoAnual: parseFloat(taxaRetorno)
      });
      setResultadoProjecao(response.data.data);
    } catch (error) {
      alert('Erro ao calcular projeção');
    } finally {
      setLoading(false);
    }
  };

  const handleBacktesting = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await simuladorAPI.backtesting({
        ticker,
        valorInvestido: parseFloat(valorInvestido),
        dataInicio,
        dataFim,
        tipoAtivo
      });
      setResultadoBacktest(response.data.data);
    } catch (error) {
      alert('Erro ao executar backtesting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/hub')}>
          <ArrowLeft size={20} />
          Voltar
        </BackButton>
        <Title>Simulador de Investimentos</Title>
      </Header>

      <TabsContainer>
        <Tab active={activeTab === 'projecao'} onClick={() => setActiveTab('projecao')}>
          <TrendingUp size={20} />
          Projeção de Metas
        </Tab>
        <Tab active={activeTab === 'backtesting'} onClick={() => setActiveTab('backtesting')}>
          <History size={20} />
          Backtesting
        </Tab>
      </TabsContainer>

      <Content>
        {activeTab === 'projecao' ? (
          <>
            <Form onSubmit={handleProjecao}>
              <InputGroup>
                <Label>Valor Inicial (R$)</Label>
                <Input type="number" step="0.01" value={valorInicial} onChange={(e) => setValorInicial(e.target.value)} placeholder="10000" required />
              </InputGroup>
              <InputGroup>
                <Label>Aporte Mensal (R$)</Label>
                <Input type="number" step="0.01" value={aporteMensal} onChange={(e) => setAporteMensal(e.target.value)} placeholder="500" required />
              </InputGroup>
              <InputGroup>
                <Label>Prazo (meses)</Label>
                <Input type="number" value={prazoMeses} onChange={(e) => setPrazoMeses(e.target.value)} placeholder="12" required />
              </InputGroup>
              <InputGroup>
                <Label>Taxa de Retorno Anual (%)</Label>
                <Input type="number" step="0.01" value={taxaRetorno} onChange={(e) => setTaxaRetorno(e.target.value)} placeholder="10" required />
              </InputGroup>
              <Button type="submit" disabled={loading} style={{ gridColumn: '1 / -1' }}>
                {loading ? 'Calculando...' : 'Simular'}
              </Button>
            </Form>

            {resultadoProjecao && (
              <>
                <ResultsGrid>
                  <ScenarioCard>
                    <ScenarioTitle>Cenário Pessimista</ScenarioTitle>
                    <ScenarioValue>R$ {resultadoProjecao.cenarios?.pessimista?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}</ScenarioValue>
                  </ScenarioCard>
                  <ScenarioCard highlight>
                    <ScenarioTitle>Cenário Moderado</ScenarioTitle>
                    <ScenarioValue>R$ {resultadoProjecao.cenarios?.moderado?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}</ScenarioValue>
                  </ScenarioCard>
                  <ScenarioCard>
                    <ScenarioTitle>Cenário Otimista</ScenarioTitle>
                    <ScenarioValue>R$ {resultadoProjecao.cenarios?.otimista?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}</ScenarioValue>
                  </ScenarioCard>
                </ResultsGrid>

                {resultadoProjecao.evolucao && (
                  <ResultCard>
                    <ResultTitle>Evolução do Patrimônio</ResultTitle>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={resultadoProjecao.evolucao}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="pessimista" stroke="#ef4444" name="Pessimista" />
                        <Line type="monotone" dataKey="moderado" stroke="#3b82f6" name="Moderado" />
                        <Line type="monotone" dataKey="otimista" stroke="#10b981" name="Otimista" />
                      </LineChart>
                    </ResponsiveContainer>
                  </ResultCard>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <Form onSubmit={handleBacktesting}>
              <InputGroup>
                <Label>Ticker</Label>
                <Input type="text" value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="PETR4" required />
              </InputGroup>
              <InputGroup>
                <Label>Valor Investido (R$)</Label>
                <Input type="number" step="0.01" value={valorInvestido} onChange={(e) => setValorInvestido(e.target.value)} placeholder="10000" required />
              </InputGroup>
              <InputGroup>
                <Label>Data Início</Label>
                <Input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} required />
              </InputGroup>
              <InputGroup>
                <Label>Data Fim</Label>
                <Input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} required />
              </InputGroup>
              <InputGroup>
                <Label>Tipo de Ativo</Label>
                <select value={tipoAtivo} onChange={(e) => setTipoAtivo(e.target.value)} style={{ padding: '0.75rem', border: '2px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '1rem' }}>
                  <option value="acao">Ação</option>
                  <option value="fii">FII</option>
                  <option value="cripto">Cripto</option>
                </select>
              </InputGroup>
              <Button type="submit" disabled={loading} style={{ gridColumn: '1 / -1' }}>
                {loading ? 'Calculando...' : 'Executar Backtesting'}
              </Button>
            </Form>

            {resultadoBacktest && (
              <>
                <ResultCard>
                  <ResultTitle>Resultado do Backtesting</ResultTitle>
                  <ResultValue>Valor Final: R$ {resultadoBacktest.valorFinal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}</ResultValue>
                  <ResultValue>Rentabilidade: {resultadoBacktest.rentabilidade?.toFixed(2) || '0'}%</ResultValue>
                </ResultCard>

                {resultadoBacktest.historico && (
                  <ResultCard>
                    <ResultTitle>Evolução Histórica</ResultTitle>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={resultadoBacktest.historico}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="data" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="valor" stroke="#3b82f6" name="Valor" />
                      </LineChart>
                    </ResponsiveContainer>
                  </ResultCard>
                )}
              </>
            )}
          </>
        )}
      </Content>
    </Container>
  );
};

export default Simulator;
