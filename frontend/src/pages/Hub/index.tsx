import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Container, Header, Title, Subtitle, Grid, HubCard, Icon, CardTitle, CardDesc, LogoutBtn } from './styles';
import { LayoutDashboard, PlusCircle, Activity, Target, BookOpen, TrendingUp, LogOut } from 'lucide-react';

const Hub: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container>
      <Header>
        <div>
          <Title>Olá, {user?.nome || 'Investidor'}!</Title>
          <Subtitle>Seu hub central de investimentos</Subtitle>
        </div>
        <LogoutBtn onClick={handleLogout}>
          <LogOut size={20} />
          Sair
        </LogoutBtn>
      </Header>

      <Grid>
        <HubCard onClick={() => navigate('/dashboard')}>
          <Icon color="#3b82f6">
            <LayoutDashboard size={40} />
          </Icon>
          <CardTitle>Meu Painel</CardTitle>
          <CardDesc>Visão geral da carteira</CardDesc>
        </HubCard>

        <HubCard onClick={() => navigate('/transactions')}>
          <Icon color="#10b981">
            <PlusCircle size={40} />
          </Icon>
          <CardTitle>Transações</CardTitle>
          <CardDesc>Registrar compras e vendas</CardDesc>
        </HubCard>

        <HubCard onClick={() => navigate('/analysis')}>
          <Icon color="#8b5cf6">
            <Activity size={40} />
          </Icon>
          <CardTitle>Análise</CardTitle>
          <CardDesc>Saúde da carteira</CardDesc>
        </HubCard>

        <HubCard onClick={() => navigate('/simulator')}>
          <Icon color="#f59e0b">
            <Target size={40} />
          </Icon>
          <CardTitle>Simulador</CardTitle>
          <CardDesc>Projeções e backtesting</CardDesc>
        </HubCard>

        <HubCard onClick={() => navigate('/education')}>
          <Icon color="#ec4899">
            <BookOpen size={40} />
          </Icon>
          <CardTitle>Educação</CardTitle>
          <CardDesc>Aprenda a investir</CardDesc>
        </HubCard>

        <HubCard onClick={() => navigate('/onboarding')}>
          <Icon color="#06b6d4">
            <TrendingUp size={40} />
          </Icon>
          <CardTitle>Meu Perfil</CardTitle>
          <CardDesc>Refazer questionário</CardDesc>
        </HubCard>
      </Grid>
    </Container>
  );
};

export default Hub;
