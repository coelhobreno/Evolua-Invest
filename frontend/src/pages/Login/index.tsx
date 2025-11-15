import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Container,
  LoginCard,
  Header,
  Logo,
  Subtitle,
  Form,
  InputGroup,
  Label,
  StyledInput,
  ErrorBox,
  ButtonGroup,
  ToggleText,
  ToggleLink
} from './styles';
import Button from '../../components/Button';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, senha);
      } else {
        if (!nome) {
          setError('Nome é obrigatório');
          setLoading(false);
          return;
        }
        await register(nome, email, senha);
      }
      
      // Redirecionar para onboarding após login/registro
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao autenticar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <LoginCard>
        <Header>
          <Logo>💰 Evolua Invest</Logo>
          <Subtitle>{isLogin ? 'Faça login para continuar' : 'Crie sua conta'}</Subtitle>
        </Header>

        <Form onSubmit={handleSubmit}>
          {error && <ErrorBox>{error}</ErrorBox>}
          
          {!isLogin && (
            <InputGroup>
              <Label>Nome Completo</Label>
              <StyledInput
                type="text"
                placeholder="Seu nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required={!isLogin}
              />
            </InputGroup>
          )}

          <InputGroup>
            <Label>Email</Label>
            <StyledInput
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </InputGroup>

          <InputGroup>
            <Label>Senha</Label>
            <StyledInput
              type="password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              minLength={6}
            />
          </InputGroup>

          <ButtonGroup>
            <Button 
              type="submit" 
              fullWidth 
              disabled={loading}
            >
              {loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Criar Conta')}
            </Button>
          </ButtonGroup>
        </Form>

        <ToggleText>
          {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}{' '}
          <ToggleLink onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Cadastre-se' : 'Faça login'}
          </ToggleLink>
        </ToggleText>
      </LoginCard>
    </Container>
  );
};

export default Login;
