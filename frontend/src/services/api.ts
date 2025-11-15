import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Criar instância do axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== AUTH =====
export const authAPI = {
  register: (data: { nome: string; email: string; senha: string }) =>
    api.post('/auth/register', data),
  
  login: (data: { email: string; senha: string }) =>
    api.post('/auth/login', data),
  
  me: () => api.get('/auth/me'),
};

// ===== PERFIL DE RISCO =====
export const perfilRiscoAPI = {
  getQuestionario: () => api.get('/perfil-risco/questionario'),
  
  processar: (respostas: Array<{ id: number; valor: number }>) =>
    api.post('/perfil-risco/processar', { respostas }),
  
  getMeuPerfil: () => api.get('/perfil-risco/meu-perfil'),
};

// ===== TRANSAÇÕES =====
export const transacoesAPI = {
  registrar: (data: any) => api.post('/transacoes', data),
  
  listar: (limit = 50, offset = 0) =>
    api.get(`/transacoes?limit=${limit}&offset=${offset}`),
  
  getCarteira: () => api.get('/transacoes/carteira'),
  
  getEstatisticas: () => api.get('/transacoes/estatisticas'),
  
  deletar: (id: string) => api.delete(`/transacoes/${id}`),
};

// ===== DASHBOARD =====
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
};

// ===== ANÁLISE =====
export const analiseAPI = {
  analisarCarteira: () => api.get('/analise'),
};

// ===== ALERTAS =====
export const alertasAPI = {
  gerar: () => api.post('/alertas/gerar'),
  
  listar: (naoLidos = false) =>
    api.get(`/alertas${naoLidos ? '?naoLidos=true' : ''}`),
  
  marcarLido: (id: string) => api.put(`/alertas/${id}/lido`),
};

// ===== SIMULADOR =====
export const simuladorAPI = {
  projecao: (data: {
    valorInicial: number;
    aporteMensal: number;
    prazoMeses: number;
    taxaRetornoAnual: number;
  }) => api.post('/simulador/projecao', data),
  
  backtesting: (data: {
    ticker: string;
    valorInvestido: number;
    dataInicio: string;
    dataFim: string;
    tipoAtivo: string;
  }) => api.post('/simulador/backtesting', data),
  
  historico: () => api.get('/simulador/historico'),
};

// ===== EDUCAÇÃO =====
export const educacaoAPI = {
  listarConteudos: (filtros?: { categoria?: string; nivel?: string }) =>
    api.get('/educacao/conteudos', { params: filtros }),
  
  getConteudo: (id: string) => api.get(`/educacao/conteudos/${id}`),
  
  personalizados: (perfilRisco: string) =>
    api.get(`/educacao/personalizados?perfilRisco=${perfilRisco}`),
  
  buscar: (termo: string) => api.get(`/educacao/buscar?q=${termo}`),
};

// ===== UPLOAD =====
export const uploadAPI = {
  uploadArquivo: (file: File) => {
    const formData = new FormData();
    formData.append('arquivo', file);
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// ===== COTAÇÕES =====
export const cotacoesAPI = {
  getCotacao: (ticker: string) => api.get(`/cotacoes/${ticker}`),
  
  getMultiplas: (tickers: string[]) =>
    api.post('/cotacoes/multiplas', { tickers }),
  
  getHistorico: (ticker: string, dataInicio: string, dataFim: string) =>
    api.get(`/cotacoes/${ticker}/historico`, {
      params: { dataInicio, dataFim },
    }),
};

export default api;
