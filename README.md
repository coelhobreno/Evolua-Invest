# 🚀 Evolua Invest

Plataforma web para consolidação e análise educacional de carteiras de investimentos.

## 📋 Sobre o Projeto

O **Evolua Invest** é uma aplicação que transforma o monitoramento de investimentos em um processo de contínuo aprendizado. A plataforma permite consolidar dados de múltiplas corretoras, analisar a saúde da carteira e receber conteúdos educativos personalizados.

## 🛠️ Stack Tecnológica

### Frontend
- **React 18** - Biblioteca para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **Styled Components** - CSS-in-JS para componentização de estilos
- **React Router DOM** - Roteamento de páginas
- **Axios** - Cliente HTTP para requisições
- **Recharts** - Biblioteca de gráficos para visualização de dados
- **Vite** - Build tool e dev server

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web para APIs RESTful
- **PostgreSQL** - Banco de dados relacional
- **postgres.js** - Driver PostgreSQL com tagged template literals
- **bcrypt** - Hashing de senhas
- **jsonwebtoken** - Autenticação JWT
- **dotenv** - Gerenciamento de variáveis de ambiente
- **multer** - Upload de arquivos
- **pdf-parse** - Parser de arquivos PDF
- **csv-parser** - Parser de arquivos CSV

## 🏗️ Arquitetura

### Backend - Padrão Controller-Service-Repository

```
backend/
├── src/
│   ├── controllers/     # Lida com requisições HTTP
│   ├── services/        # Lógica de negócios
│   ├── repositories/    # Acesso ao banco de dados
│   ├── middlewares/     # Middlewares (autenticação, etc)
│   ├── routes/          # Definição de rotas
│   ├── config/          # Configurações (database, etc)
│   └── server.js        # Servidor Express
```

### Frontend - Componentização com Styled Components

```
frontend/
├── src/
│   ├── components/      # Componentes reutilizáveis
│   │   ├── Button/
│   │   │   ├── index.tsx
│   │   │   └── styles.ts
│   │   ├── Card/
│   │   └── Input/
│   ├── pages/           # Páginas da aplicação
│   ├── styles/          # Estilos globais
│   ├── services/        # Serviços de API
│   ├── contexts/        # Contextos React
│   └── App.tsx
```

## ⚡ Quick Start

### Pré-requisitos
- Node.js 16+
- PostgreSQL 12+
- npm ou yarn

### 1. Configuração do Banco de Dados

```bash
# Conectar ao PostgreSQL
psql -U postgres

# Criar banco de dados
CREATE DATABASE evoluir_invest;
ALTER USER postgres PASSWORD 'password';

# Executar script de inicialização
\i backend/src/config/init-database.sql
```

### 2. Configurar Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações

# Iniciar servidor
npm start
```

Backend rodará em: **http://localhost:3000**

### 3. Configurar Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar aplicação
npm run dev
```

Frontend rodará em: **http://localhost:3001**

## 🔗 URLs Importantes

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/health

## 📚 Funcionalidades Principais

### ✅ Todas as Funcionalidades Implementadas (100%)

- **F1**: Módulo de Onboarding e Perfil de Risco (questionário completo)
- **F2**: Módulo de Transações e Consolidação (com upload PDF/CSV)
- **F3**: Painel de Controle (Dashboard com KPIs e gráficos)
- **F4**: Módulo de Análise (Saúde da Carteira com score)
- **F5**: Sistema de Alertas Inteligentes (automático)
- **F6**: Módulo Simulador de Metas e Backtesting (completo)
- **F7**: Módulos Educativos Contextuais (personalizados)
- **Upload**: Parser de PDF/CSV para importação de extratos
- **Cotações**: Integração com Finnhub/Alpha Vantage
- **Autenticação**: JWT + bcrypt completo
- **Frontend**: Componentização CSS com Styled Components

## 🔐 Segurança

- Senhas hasheadas com **bcrypt** (salt rounds: 10)
- Autenticação baseada em **JWT**
- Tokens com expiração configurável
- Middleware de autenticação para rotas protegidas
- Variáveis sensíveis em arquivo `.env` (não versionado)
- UUIDs gerados com `crypto.randomUUID()`

## 📝 Scripts Disponíveis

### Backend
```bash
npm start      # Iniciar servidor
npm run dev    # Modo desenvolvimento com hot-reload
```

### Frontend
```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build para produção
npm run preview  # Preview do build
```

## 🎨 Padrão de Componentização CSS

Todos os componentes seguem o padrão:

```typescript
// components/ComponentName/index.tsx
import { Container } from './styles';

const ComponentName = () => {
  return <Container>...</Container>;
};

// components/ComponentName/styles.ts
import styled from 'styled-components';

export const Container = styled.div`
  // Estilos usando variáveis CSS
  color: var(--text-primary);
  background: var(--background);
`;
```

## 🌐 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Obter dados do usuário autenticado

### Perfil de Risco (F1)
- `GET /api/perfil-risco/questionario` - Obter questionário
- `POST /api/perfil-risco/processar` - Processar respostas
- `GET /api/perfil-risco/meu-perfil` - Obter meu perfil

### Transações (F2)
- `POST /api/transacoes` - Registrar transação
- `GET /api/transacoes` - Listar transações
- `GET /api/transacoes/carteira` - Obter carteira consolidada
- `GET /api/transacoes/estatisticas` - Estatísticas
- `DELETE /api/transacoes/:id` - Deletar transação

### Dashboard (F3)
- `GET /api/dashboard` - Dados completos do dashboard

### Análise (F4)
- `GET /api/analise` - Analisar saúde da carteira

### Alertas (F5)
- `POST /api/alertas/gerar` - Gerar alertas
- `GET /api/alertas` - Listar alertas
- `PUT /api/alertas/:id/lido` - Marcar como lido

### Simulador (F6)
- `POST /api/simulador/projecao` - Simular projeção futura
- `POST /api/simulador/backtesting` - Simular backtesting
- `GET /api/simulador/historico` - Histórico de simulações

### Educação (F7)
- `GET /api/educacao/conteudos` - Listar conteúdos
- `GET /api/educacao/conteudos/:id` - Obter conteúdo
- `GET /api/educacao/personalizados` - Conteúdos personalizados
- `GET /api/educacao/buscar` - Buscar conteúdos

### Upload
- `POST /api/upload` - Upload de PDF/CSV

### Cotações
- `GET /api/cotacoes/:ticker` - Obter cotação
- `POST /api/cotacoes/multiplas` - Múltiplas cotações
- `GET /api/cotacoes/:ticker/historico` - Histórico

**Documentação completa:** Ver `backend/API_DOCUMENTATION.md`

## 📄 Licença

MIT

## 👥 Contribuindo

Este projeto segue estritamente as tecnologias definidas no documento de requisitos. Qualquer contribuição deve respeitar a stack tecnológica estabelecida.

---

**Evolua Invest** - Transforme o monitoramento dos seus investimentos em um processo de contínuo aprendizado 📈
