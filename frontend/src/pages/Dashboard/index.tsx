import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../../services/api';
import { Container, Header, Title, BackButton, KPIGrid, KPICard, KPIValue, KPILabel, ChartsGrid, ChartCard, ChartTitle } from './styles';
import { ArrowLeft } from 'lucide-react';
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardAPI.getDashboard();
      setData(response.data.data);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Container><p>Carregando...</p></Container>;
  if (!data) return <Container><p>Sem dados</p></Container>;

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/hub')}>
          <ArrowLeft size={20} />
          Voltar
        </BackButton>
        <Title>Meu Painel</Title>
      </Header>

      <KPIGrid>
        <KPICard>
          <KPIValue>R$ {data.kpis?.patrimonioTotal?.toLocaleString('pt-BR') || '0,00'}</KPIValue>
          <KPILabel>Patrimônio Total</KPILabel>
        </KPICard>
        <KPICard>
          <KPIValue>{data.kpis?.rentabilidade?.toFixed(2) || '0'}%</KPIValue>
          <KPILabel>Rentabilidade</KPILabel>
        </KPICard>
        <KPICard>
          <KPIValue>{data.kpis?.totalAtivos || 0}</KPIValue>
          <KPILabel>Total de Ativos</KPILabel>
        </KPICard>
      </KPIGrid>

      <ChartsGrid>
        <ChartCard>
          <ChartTitle>Distribuição da Carteira</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.distribuicao || []}
                dataKey="valor"
                nameKey="tipo"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {(data.distribuicao || []).map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard>
          <ChartTitle>Evolução do Patrimônio</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.evolucao || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="valor" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </ChartsGrid>
    </Container>
  );
};

export default Dashboard;
