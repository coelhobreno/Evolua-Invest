import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import perfilRiscoRoutes from './routes/perfilRiscoRoutes.js';
import transacaoRoutes from './routes/transacaoRoutes.js';
import apiRoutes from './routes/index.js';
import uploadRoutes from './routes/uploadRoutes.js';
import cotacoesRoutes from './routes/cotacoes.js';

// Carregar variáveis de ambiente
dotenv.config();

// Criar aplicação Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de log de requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rotas
app.get('/', (req, res) => {
  res.json({
    message: 'Evolua Invest API',
    version: '1.0.0',
    status: 'online'
  });
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/perfil-risco', perfilRiscoRoutes);
app.use('/api/transacoes', transacaoRoutes);
app.use('/api', apiRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/cotacoes', cotacoesRoutes);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// Middleware de tratamento de erros 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada'
  });
});

// Middleware de tratamento de erros gerais
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Iniciar servidor
async function startServer() {
  try {
    // Testar conexão com o banco
    await testConnection();
    
    // Iniciar servidor Express
    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
      console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 CORS configurado para: ${process.env.CORS_ORIGIN || '*'}`);
      console.log('\n✅ Backend pronto para receber requisições!\n');
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();

export default app;
