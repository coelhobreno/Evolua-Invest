# 📚 Documentação da API - Evolua Invest

## 🔐 Autenticação

Todas as rotas protegidas requerem token JWT no header:
```
Authorization: Bearer {token}
```

---

## 🔑 Autenticação (F1 - Parcial)

### POST /api/auth/register
Registrar novo usuário

**Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123",
  "perfilRisco": "moderado" // opcional
}
```

### POST /api/auth/login
Login de usuário

**Body:**
```json
{
  "email": "joao@email.com",
  "senha": "senha123"
}
```

### GET /api/auth/me
Obter dados do usuário autenticado (protegida)

---

## 🎯 Perfil de Risco (F1)

### GET /api/perfil-risco/questionario
Obter questionário de perfil de risco (protegida)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "pergunta": "Qual é o seu objetivo principal ao investir?",
      "opcoes": [...]
    }
  ]
}
```

### POST /api/perfil-risco/processar
Processar respostas do questionário (protegida)

**Body:**
```json
{
  "respostas": [
    { "id": 1, "valor": 2 },
    { "id": 2, "valor": 3 },
    ...
  ]
}
```

### GET /api/perfil-risco/meu-perfil
Obter perfil do usuário (protegida)

---

## 💰 Transações (F2)

### POST /api/transacoes
Registrar nova transação (protegida)

**Body:**
```json
{
  "ticker": "PETR4",
  "tipo": "compra",
  "quantidade": 100,
  "precoUnitario": 35.50,
  "dataTransacao": "2024-01-15",
  "tipoAtivo": "acao",
  "corretora": "XP Investimentos",
  "taxa": 5.00,
  "observacoes": "Primeira compra"
}
```

### GET /api/transacoes
Listar transações (protegida)

**Query params:**
- `limit`: número de resultados (padrão: 50)
- `offset`: paginação (padrão: 0)

### GET /api/transacoes/carteira
Obter carteira consolidada (protegida)

**Response:**
```json
{
  "success": true,
  "data": {
    "ativos": [...],
    "distribuicao": [...],
    "patrimonioTotal": 50000.00
  }
}
```

### GET /api/transacoes/estatisticas
Obter estatísticas de transações (protegida)

### DELETE /api/transacoes/:id
Deletar transação (protegida)

---

## 📊 Dashboard (F3)

### GET /api/dashboard
Obter dados completos do dashboard (protegida)

**Response:**
```json
{
  "success": true,
  "data": {
    "kpis": {
      "patrimonioTotal": "50000.00",
      "totalAtivos": 5,
      "totalTransacoes": 20,
      "rentabilidade": "12.50"
    },
    "distribuicao": [...],
    "evolucao": [...],
    "ultimasTransacoes": [...]
  }
}
```

---

## 🔍 Análise de Carteira (F4)

### GET /api/analise
Analisar saúde da carteira (protegida)

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 85,
    "perfil": "moderado",
    "alocacaoAtual": {...},
    "alocacaoIdeal": {...},
    "desalinhamentos": [...],
    "diagnostico": {
      "resumo": "...",
      "nivel": "excelente",
      "recomendacoes": [...]
    }
  }
}
```

---

## 🔔 Alertas (F5)

### POST /api/alertas/gerar
Gerar alertas baseados na carteira (protegida)

### GET /api/alertas
Listar alertas (protegida)

**Query params:**
- `naoLidos`: true/false (filtrar apenas não lidos)

### PUT /api/alertas/:id/lido
Marcar alerta como lido (protegida)

---

## 🎯 Simulador (F6)

### POST /api/simulador/projecao
Simular projeção futura (protegida)

**Body:**
```json
{
  "valorInicial": 10000,
  "aporteMensal": 500,
  "prazoMeses": 120,
  "taxaRetornoAnual": 12
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "parametros": {...},
    "cenarios": {
      "pessimista": {...},
      "moderado": {...},
      "otimista": {...}
    }
  }
}
```

### POST /api/simulador/backtesting
Simular backtesting (protegida)

**Body:**
```json
{
  "ticker": "PETR4",
  "valorInvestido": 10000,
  "dataInicio": "2020-01-01",
  "dataFim": "2024-01-01",
  "tipoAtivo": "acao"
}
```

### GET /api/simulador/historico
Listar simulações anteriores (protegida)

---

## 📚 Educação (F7)

### GET /api/educacao/conteudos
Listar conteúdos educativos (protegida)

**Query params:**
- `categoria`: filtrar por categoria
- `nivel`: filtrar por nível (iniciante, intermediario, avancado)

### GET /api/educacao/conteudos/:id
Obter conteúdo específico (protegida)

### GET /api/educacao/personalizados
Obter conteúdos personalizados por perfil (protegida)

**Query params:**
- `perfilRisco`: conservador, moderado, arrojado

### GET /api/educacao/buscar
Buscar conteúdos (protegida)

**Query params:**
- `q`: termo de busca

---

## 📤 Upload de Arquivos

### POST /api/upload
Upload e processamento de PDF/CSV (protegida)

**Form data:**
- `arquivo`: arquivo PDF ou CSV

**Response:**
```json
{
  "success": true,
  "message": "Arquivo processado com sucesso",
  "data": {
    "total": 10,
    "sucesso": 9,
    "erros": 1,
    "detalhes": {...}
  }
}
```

**Formato CSV esperado:**
```csv
ticker,tipo,quantidade,preco,data,corretora,tipo_ativo
PETR4,compra,100,35.50,2024-01-15,XP,acao
VALE3,compra,50,68.20,2024-01-16,Rico,acao
```

---

## 💹 Cotações

### GET /api/cotacoes/:ticker
Obter cotação atual de um ativo (protegida)

**Response:**
```json
{
  "success": true,
  "data": {
    "ticker": "PETR4",
    "preco": 35.50,
    "variacao": 2.5,
    "dataHora": "2024-01-15T10:30:00Z",
    "fonte": "Finnhub"
  }
}
```

### POST /api/cotacoes/multiplas
Obter cotações de múltiplos ativos (protegida)

**Body:**
```json
{
  "tickers": ["PETR4", "VALE3", "ITUB4"]
}
```

### GET /api/cotacoes/:ticker/historico
Obter histórico de preços (protegida)

**Query params:**
- `dataInicio`: data inicial (YYYY-MM-DD)
- `dataFim`: data final (YYYY-MM-DD)

---

## 🏥 Health Check

### GET /health
Verificar status da API

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 📋 Códigos de Status HTTP

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Requisição inválida
- `401` - Não autenticado
- `403` - Token inválido
- `404` - Não encontrado
- `500` - Erro interno do servidor

---

## 🔧 Configuração de APIs Externas

### Finnhub (Cotações)
1. Criar conta em https://finnhub.io/
2. Obter API key
3. Adicionar no `.env`: `FINNHUB_API_KEY=sua_chave`

### Alpha Vantage (Cotações - Alternativa)
1. Criar conta em https://www.alphavantage.co/
2. Obter API key
3. Adicionar no `.env`: `ALPHAVANTAGE_API_KEY=sua_chave`

**Nota:** Se nenhuma API estiver configurada, o sistema usará cotações simuladas.
