import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts';
import {
  LayoutDashboard, TrendingUp, BookOpen, AlertTriangle,
  PlusCircle, Wallet, ArrowUpRight, ArrowDownRight, History, Target,
  CheckCircle2, Settings, LogOut, User, FileText, Upload, Home,
  School, ChevronRight, X, PlayCircle, Lock,
  PieChart as PieChartIcon, Activity, HelpCircle, FileSpreadsheet, AlertCircle,
  XCircle, Zap, Search, DollarSign, Brain, BarChart2, Briefcase,
  Mail, Eye, EyeOff,
  ChevronLeft, // Adicionado para "Voltar"
  Book, // Adicionado para aulas
  ChevronRightCircle // Adicionado para Quiz
} from 'lucide-react';

// --- CONSTANTES DE PERSISTÊNCIA ---
const LOCAL_STORAGE_KEYS = {
  PROFILE: 'evolua_userProfile',
  PORTFOLIO: 'evolua_portfolio',
  TRANSACTIONS: 'evolua_transactions',
  AUTH: 'evolua_isAuthenticated',
};

// --- MOCK DATA & UTILS ---
const INITIAL_ASSETS = [
  { id: 1, type: 'Renda Fixa', name: 'Tesouro Selic 2029', value: 15000, allocation: 30 },
  { id: 2, type: 'Renda Fixa', name: 'CDB Banco X', value: 10000, allocation: 20 },
  { id: 3, type: 'Ações BR', name: 'PETR4', value: 8000, allocation: 16 },
  { id: 4, type: 'Ações BR', name: 'VALE3', value: 7000, allocation: 14 },
  { id: 5, type: 'FIIs', name: 'HGLG11', value: 5000, allocation: 10 },
  { id: 6, type: 'Cripto', name: 'Bitcoin', value: 5000, allocation: 10 },
];

const INITIAL_TRANSACTIONS = [
  { id: 1, date: '2025-11-10', type: 'COMPRA', asset: 'PETR4', value: 1500 },
  { id: 2, date: '2025-11-05', type: 'COMPRA', asset: 'Tesouro Selic', value: 5000 },
];

const MOCK_B3_IMPORT_DATA = [
  { id: 101, date: '2025-10-15', type: 'COMPRA', asset: 'WEGE3', value: 2500.00, origin: 'B3 Import' },
  { id: 102, date: '2025-10-15', type: 'VENDA', asset: 'VALE3', value: 1200.50, origin: 'B3 Import' },
  { id: 103, date: '2025-10-20', type: 'RENDIMENTO', asset: 'HGLG11', value: 50.00, origin: 'B3 Import' },
];
const COLORS = ['#0ea5e9', '#3b82f6', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e'];
const RISK_PROFILES = {
  conservador: {
    label: 'Conservador',
    idealAllocation: { 'Renda Fixa': 80, 'FIIs': 15, 'Ações BR': 5, 'Ações INT': 0, 'Cripto': 0 },
    description: 'Prioriza segurança e liquidez. Aceita baixa volatilidade.'
  },
  moderado: {
    label: 'Moderado',
    idealAllocation: { 'Renda Fixa': 50, 'FIIs': 25, 'Ações BR': 15, 'Ações INT': 5, 'Cripto': 5 },
    description: 'Busca equilíbrio entre segurança e rentabilidade a médio prazo.'
  },
  arrojado: {
    label: 'Arrojado',
    idealAllocation: { 'Renda Fixa': 20, 'FIIs': 20, 'Ações BR': 30, 'Ações INT': 20, 'Cripto': 10 },
    description: 'Foco em rentabilidade a longo prazo. Aceita alta volatilidade.'
  }
};
const EDUCATIONAL_CONTENT = {
  diversification_risk: { title: 'Risco de Concentração', content: 'Você tem mais de 20% do patrimônio em um único ativo. Isso aumenta seu risco específico.', link: 'risk_concentration' },
  profile_mismatch_crypto: { title: 'Alerta de Perfil: Criptoativos', content: 'Seu perfil Conservador não condiz com alta exposição em Cripto. Cuidado com a volatilidade.', link: 'crypto_basics' },
  opportunity_fixed: { title: 'Oportunidade: Renda Fixa', content: 'Sua alocação em Renda Fixa está abaixo do ideal para seu perfil. Aproveite os juros atuais.', link: 'fixed_income' }
};

// --- DADOS DE SIMULAÇÃO (BACKTEST E PROJEÇÃO) ---
const BACKTEST_DATA = {
  'IBOV': { name: 'Ibovespa', type: 'Ação BR', history: [100, 105, 115, 120, 110, 130, 150, 145, 160, 180, 190] },
  'CDI': { name: 'CDI (Renda Fixa)', type: 'Renda Fixa', history: [100, 112, 125, 138, 145, 152, 160, 170, 185, 205, 230] },
  'PETR4': { name: 'Petrobras (PETR4)', type: 'Ação BR', history: [100, 110, 105, 140, 135, 180, 210, 250, 240, 300, 320] },
  'VALE3': { name: 'Vale (VALE3)', type: 'Ação BR', history: [100, 120, 115, 130, 150, 140, 160, 180, 190, 170, 210] },
  'HGLG11': { name: 'FII HGLG11', type: 'FII', history: [100, 108, 112, 115, 118, 122, 125, 130, 132, 135, 140] },
  'Bitcoin': { name: 'Bitcoin (BTC)', type: 'Cripto', history: [100, 300, 250, 500, 1500, 1200, 2000, 4000, 3500, 6000, 5500] }
};

// --- Níveis de Risco (Usado para Presets) ---
const BACKTEST_ASSET_RISK_WEIGHTS = {
  'Renda Fixa': { seguro: 90, moderado: 50, arrojado: 20 },
  'FII': { seguro: 10, moderado: 25, arrojado: 10 },
  'Ação BR': { seguro: 0, moderado: 20, arrojado: 50 },
  'Cripto': { seguro: 0, moderado: 5, arrojado: 20 }
};

// --- MODIFICADO: Taxas de Projeção Futura com Cenários (Anual) ---
const FUTURE_PROJECTION_RATES = {
  'IBOV': { pessimista: 0.05, moderado: 0.12, otimista: 0.18 }, // 5%, 12%, 18%
  'CDI': { pessimista: 0.08, moderado: 0.10, otimista: 0.11 }, // 8%, 10%, 11%
  'PETR4': { pessimista: 0.06, moderado: 0.14, otimista: 0.22 }, // 6%, 14%, 22%
  'VALE3': { pessimista: 0.05, moderado: 0.13, otimista: 0.20 }, // 5%, 13%, 20%
  'HGLG11': { pessimista: 0.07, moderado: 0.11, otimista: 0.14 }, // 7%, 11%, 14%
  'Bitcoin': { pessimista: -0.10, moderado: 0.20, otimista: 0.50 } // -10%, 20%, 50%
};

// --- ADICIONADO: Justificativas dos Cenários ---
const SCENARIO_EXPLANATIONS = {
  pessimista: "Crise econômica, juros altos para controlar a inflação e recessão. O CDI (Renda Fixa) se torna o 'porto seguro', enquanto Ações e Cripto tendem a cair.",
  moderado: "Economia crescendo dentro do esperado, com inflação e juros controlados. Este é o cenário base, alinhado com as médias históricas.",
  otimista: "Crescimento econômico forte, juros baixos e inflação controlada. Isso 'empurra' o dinheiro para ativos de risco (Ações, Cripto) em busca de maior rentabilidade."
};
// --- FIM DA ADIÇÃO ---


// --- MODIFICADO: Módulos Educacionais com Aulas e Conteúdo ---
const EDU_MODULES_DATA = [ // Renomeado para EDU_MODULES_DATA para evitar conflito de estado
  {
    id: 'basics',
    title: 'Fundamentos do Investimento',
    description: 'Aprenda o básico para começar sua jornada. O que são juros, inflação e os principais tipos de investimento.',
    progress: 0, // O progresso será calculado dinamicamente
    locked: false,
    lessons: [
      { id: 'b1', title: 'O que é Inflação e por que ela importa?', duration: '5 min', done: false, content: 'A inflação é o aumento contínuo e generalizado dos preços de bens e serviços em uma economia. Imagine que um café custava R$ 5,00 no ano passado e hoje custa R$ 5,50. Isso é a inflação agindo. Ela é seu inimigo número 1, pois corrói seu poder de compra. Se seu dinheiro rende menos que a inflação, você está perdendo dinheiro, mesmo que seu saldo esteja subindo.' },
      { id: 'b2', title: 'Juros Simples vs. Juros Compostos', duration: '8 min', done: false, content: 'Juros Simples são calculados apenas sobre o valor inicial (Ex: R$ 1.000 a 10% ao ano = R$ 100 de juros todo ano). Juros Compostos (a "mágica") são calculados sobre o valor inicial MAIS os juros acumulados (Ex: R$ 1.000 a 10% = R$ 100 no Ano 1. No Ano 2, os 10% são sobre R$ 1.100, gerando R$ 110). Albert Einstein supostamente chamou os juros compostos de a oitava maravilha do mundo.' },
      { id: 'b3', title: 'Renda Fixa vs. Renda Variável', duration: '10 min', done: false, content: 'Renda Fixa: Você sabe (ou tem uma previsão) de quanto vai ganhar no vencimento. Você está "emprestando" dinheiro (para o governo, bancos). Ex: Tesouro Selic, CDBs. É mais seguro. Renda Variável: Você não sabe quanto vai ganhar. Você está se tornando "sócio" de um negócio (Ações) ou comprando um ativo (Cripto). O potencial de ganho é maior, mas o risco de perda também. Ex: Ações da Petrobras, FIIs, Bitcoin.' },
      { id: 'b4', title: 'Seu Perfil de Risco', duration: '7 min', done: false, content: 'Seu perfil (Conservador, Moderado, Arrojado) define quanto risco você está disposto e PODE correr. Ele é o seu guia para montar uma carteira. Um conservador foca em Renda Fixa, enquanto um arrojado aceita a volatilidade da Renda Variável em troca de maiores retornos no longo prazo. O quiz que você fez nos ajudou a definir o seu.' },
    ],
    // --- ADICIONADO: Quiz do Módulo ---
    quiz: {
      minToPass: 2, // Precisa acertar 2 de 3
      questions: [
        {
          q: "Qual o principal inimigo do seu dinheiro, que corrói seu poder de compra?",
          options: ["Juros Compostos", "Inflação", "Renda Variável"],
          correctAnswer: "Inflação"
        },
        {
          q: "O que melhor define 'Renda Fixa'?",
          options: ["Um investimento que rende 10% todo ano, sem falha.", "Um empréstimo (para banco/governo) com regras de retorno definidas.", "Investir em Ações de empresas sólidas."],
          correctAnswer: "Um empréstimo (para banco/governo) com regras de retorno definidas."
        },
        {
          q: "A 'mágica' de ganhar juros sobre juros que já foram ganhos chama-se:",
          options: ["Juros Simples", "Juros Abusivos", "Juros Compostos"],
          correctAnswer: "Juros Compostos"
        }
      ]
    }
    // --- FIM DA ADIÇÃO ---
  },
  {
    id: 'fixed_income',
    title: 'Dominando a Renda Fixa',
    description: 'Entenda a fundo como funcionam os títulos do Tesouro Direto, CDBs, LCIs/LCAs e Debêntures.',
    progress: 0,
    locked: false,
    lessons: [
      { id: 'rf1', title: 'O que é o Tesouro Direto?', duration: '10 min', done: false, content: 'Tesouro Direto é uma plataforma do governo federal para você comprar títulos públicos. É considerado o investimento mais seguro do país, pois é garantido pelo Tesouro Nacional. É excelente para iniciantes e para a reserva de emergência.' },
      { id: 'rf2', title: 'Tipos de Tesouro: Selic, Prefixado e IPCA+', duration: '15 min', done: false, content: 'Tesouro Selic (Pós-fixado): Rende o valor da taxa Selic. Ideal para reserva de emergência, pois não perde dinheiro se sacar antes. Tesouro Prefixado: Você sabe exatamente quanto vai receber no vencimento (ex: 10% ao ano). Se sacar antes, pode perder ou ganhar dinheiro. Tesouro IPCA+ (Híbrido): Paga a inflação (IPCA) + uma taxa fixa. Protege seu dinheiro da inflação e garante um ganho real.' },
      { id: 'rf3', title: 'CDBs e a proteção do FGC', duration: '8 min', done: false, content: 'CDB (Certificado de Depósito Bancário) é como o Tesouro Direto, mas você empresta dinheiro para Bancos. Eles são protegidos pelo FGC (Fundo Garantidor de Créditos) em até R$ 250.000 por CPF e por instituição. Muitos CDBs de bancos menores pagam mais que o Tesouro Selic.' },
      { id: 'rf4', title: 'LCIs e LCAs: Investindo sem Imposto', duration: '7 min', done: false, content: 'LCI (Letra de Crédito Imobiliário) e LCA (Letra de Crédito do Agronegócio) são parecidas com CDBs, mas o dinheiro financia os setores imobiliário e agrícola. A GRANDE vantagem: elas são ISENTAS de Imposto de Renda para pessoa física.' },
      { id: 'rf5', title: 'Debêntures e o Risco de Crédito', duration: '12 min', done: false, content: 'Debêntures são títulos de Renda Fixa onde você empresta dinheiro para EMPRESAS (não bancos ou governo). Elas não têm proteção do FGC, por isso são mais arriscadas (risco de crédito da empresa) e, geralmente, pagam juros maiores para compensar.' },
    ],
    quiz: null // Sem quiz por enquanto
  },
  {
    id: 'risks',
    title: 'Gestão de Riscos e Volatilidade',
    description: 'Aprenda a proteger sua carteira, entender a volatilidade e diversificar de forma inteligente.',
    progress: 0,
    locked: false,
    lessons: [
      { id: 'r1', title: 'O que é Risco?', duration: '5 min', done: false, content: 'Risco, em investimentos, não é apenas "perder dinheiro". É a incerteza sobre o futuro. Volatilidade (o sobe e desce) é um tipo de risco. Risco de Crédito (calote) é outro. Risco de Liquidez (não conseguir vender) é outro. Não existe investimento sem risco (até a Poupança tem o risco de render menos que a inflação).' },
      { id: 'r2', title: 'Risco vs. Retorno', duration: '8 min', done: false, content: 'São irmãos siameses. Para ter um potencial de retorno MAIOR, você precisa aceitar um risco MAIOR. Desconfie de qualquer promessa de "alto ganho com baixo risco". O CDI é o seu "ponto zero": qualquer investimento com mais risco que o CDI deve, obrigatoriamente, ter um potencial de ganho maior que ele no longo prazo.' },
      { id: 'r3', title: 'O poder da Diversificação', duration: '10 min', done: false, content: 'A famosa frase: "Não coloque todos os ovos na mesma cesta". Diversificar significa dividir seu dinheiro em diferentes tipos de ativos (Renda Fixa, Ações BR, Ações EUA, Cripto). Quando um cai, o outro pode subir, equilibrando sua carteira. A aba "Saúde da Carteira" no nosso app te ajuda exatamente com isso.' },
      { id: 'r4', title: 'Reserva de Emergência: Seu colchão', duration: '7 min', done: false, content: 'É o dinheiro que você DEVE ter antes de começar a investir em risco. É um valor (6 a 12 meses do seu custo de vida) guardado em um local seguro e de saque rápido (Liquidez). Ex: Tesouro Selic, CDB 100% do CDI. Essa reserva impede que você tenha que vender suas Ações na baixa por causa de um pneu furado.' },
    ],
    quiz: null // Sem quiz por enquanto
  },
  {
    id: 'crypto_basics',
    title: 'Entendendo Criptoativos',
    description: 'Um módulo avançado (e bloqueado) sobre Bitcoin, Ethereum e a tecnologia Blockchain. (Requer perfil Moderado ou Arrojado)',
    progress: 0,
    locked: true,
    lessons: [
      { id: 'c1', title: 'O que é Blockchain?', duration: '10 min', done: false, content: 'Blockchain é a tecnologia por trás do Bitcoin. Pense nela como um livro-caixa digital, público e imutável. Cada "bloco" contém um registro de transações, e cada bloco é "acorrentado" ao anterior, tornando impossível alterar dados passados sem que todos saibam.' },
      { id: 'c2', title: 'O que é Bitcoin?', duration: '12 min', done: false, content: 'Bitcoin (BTC) é a primeira e mais famosa criptomoeda. É um dinheiro digital descentralizado, o que significa que não é controlado por nenhum banco ou governo. Funciona na tecnologia Blockchain. Muitos o veem como "Ouro Digital", uma reserva de valor contra a inflação dos governos.' },
      { id: 'c3', title: 'Riscos e Volatilidade de Cripto', duration: '8 min', done: false, content: 'Cripto é a classe de ativos mais volátil que existe. Quedas de 50% ou altas de 100% em curtos períodos são comuns. É um mercado novo, não regulamentado em muitos lugares, e sujeito a tudo, desde mudanças na tecnologia até tweets de celebridades. Invista apenas uma pequena parte do seu patrimônio que você aceita perder.' },
    ],
    quiz: null // Sem quiz por enquanto
  },
];
// --- FIM DA MODIFICAÇÃO ---

// --- ICONS WORKAROUND ---
const HeartPulse = ({ size = 24, className = "" }) => (<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" /></svg>);


// --- COMPONENTS ---
const Card = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all ${onClick ? 'cursor-pointer hover:shadow-md hover:border-blue-100 active:scale-[0.98]' : ''} ${className}`}>
    {children}
  </div>
);

const Metric = ({ label, value, subvalue, trend, icon: Icon, color = 'blue' }) => (
  <Card>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {subvalue && <p className="text-sm text-slate-400 mt-1">{subvalue}</p>}
      </div>
      <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-500`}>
        {Icon && <Icon size={24} />}
      </div>
    </div>
    {trend && (
      <div className={`flex items-center gap-1 mt-4 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
        {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        <span className="font-medium">{Math.abs(trend)}% este mês</span>
      </div>
    )}
  </Card>
);

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`bg-white rounded-2xl w-full ${maxWidth} animate-in zoom-in-95 duration-200 my-8`}>
        <div className="flex justify-between items-center p-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// --- FUNÇÃO AUXILIAR PARA CARREGAR DO LOCALSTORAGE ---
const loadFromStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Erro ao carregar ${key} do localStorage`, error);
    return defaultValue;
  }
};


// --- MAIN APP ---
export default function App() {
  // --- ADICIONADO: Estado de Autenticação ---
  const [isAuthenticated, setIsAuthenticated] = useState(() => loadFromStorage(LOCAL_STORAGE_KEYS.AUTH, false));
  // --- FIM DA ADIÇÃO ---

  const [currentView, setCurrentView] = useState(() => {
    const savedProfile = loadFromStorage(LOCAL_STORAGE_KEYS.PROFILE, null);
    return savedProfile ? 'hub' : 'onboarding';
  });

  const [userProfile, setUserProfile] = useState(() => loadFromStorage(LOCAL_STORAGE_KEYS.PROFILE, null));
  const [portfolio, setPortfolio] = useState(() => loadFromStorage(LOCAL_STORAGE_KEYS.PORTFOLIO, INITIAL_ASSETS));
  const [transactions, setTransactions] = useState(() => loadFromStorage(LOCAL_STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS));

  // --- ADICIONADO: Estado para Módulos Educacionais ---
  // Inicializa o estado dos módulos a partir dos dados, permitindo que 'done' seja alterado
  const [eduModules, setEduModules] = useState(() => loadFromStorage('evolua_eduModules', EDU_MODULES_DATA));
  // --- FIM DA ADIÇÃO ---

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isImportPreviewOpen, setIsImportPreviewOpen] = useState(false);
  const [importData, setImportData] = useState([]);

  // --- MODIFICADO: Estado do Quiz ---
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({}); // Trocado de quizScore para quizAnswers
  // --- FIM DA MODIFICAÇÃO ---

  // --- ADICIONADO: useEffect para salvar Autenticação ---
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);
  // --- FIM DA ADIÇÃO ---

  useEffect(() => {
    if (userProfile) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.PROFILE);
    }
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.PORTFOLIO, JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  // --- ADICIONADO: useEffect para salvar progresso dos módulos ---
  useEffect(() => {
    localStorage.setItem('evolua_eduModules', JSON.stringify(eduModules));
  }, [eduModules]);
  // --- FIM DA ADIÇÃO ---


  const handleLogout = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.PROFILE);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.PORTFOLIO);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TRANSACTIONS);
    // --- ADICIONADO: Logout limpa autenticação ---
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH);
    setIsAuthenticated(false);
    // --- FIM DA ADIÇÃO ---

    // --- ADICIONADO: Resetar progresso de estudos ---
    localStorage.removeItem('evolua_eduModules');
    setEduModules(EDU_MODULES_DATA);
    // --- FIM DA ADIÇÃO ---

    setUserProfile(null);
    setPortfolio(INITIAL_ASSETS);
    setTransactions(INITIAL_TRANSACTIONS);
    // --- MODIFICADO: Resetar o quiz ---
    setQuizStep(0);
    setQuizAnswers({}); // Trocado de setQuizScore(0)
    // --- FIM DA MODIFICAÇÃO ---

    setCurrentView('onboarding'); // Volta para o onboarding (que só será visto após o login)
  };

  const totalPatrimony = portfolio.reduce((acc, asset) => acc + asset.value, 0);
  const allocationByType = Object.values(portfolio.reduce((acc, asset) => {
    if (!acc[asset.type]) acc[asset.type] = { name: asset.type, value: 0 };
    acc[asset.type].value += asset.value;
    return acc;
  }, {}));


  // --- VIEWS & MODALS ---

  // --- ADICIONADO: Componente de Login ---
  const LoginView = () => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      setError('');
      if (!email.includes('@') || password.length < 6) {
        setError('E-mail ou senha inválidos. (Senha mín. 6 caracteres)');
        return;
      }
      // Simulação de login/registro bem-sucedido
      setIsAuthenticated(true);
      // Não importa se é login ou registro, apenas autentica
    };

    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg">
              <span className="text-4xl font-bold">E</span>
            </div>
            <h1 className="text-3xl font-bold text-blue-900 mt-6 mb-2">
              {isRegistering ? 'Crie sua Conta' : 'Bem-vindo de volta!'}
            </h1>
            <p className="text-lg text-slate-600">
              {isRegistering ? 'Comece sua jornada para evoluir seus investimentos.' : 'Acesse seu painel para continuar evoluindo.'}
            </p>
          </div>

          <Card className="shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegistering && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Seu nome"
                      className="w-full p-3 pl-10 border border-slate-300 rounded-lg"
                      required
                    />
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full p-3 pl-10 border border-slate-300 rounded-lg"
                    required
                  />
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full p-3 pl-10 pr-10 border border-slate-300 rounded-lg"
                    required
                  />
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-600 font-medium text-center">{error}</p>
              )}

              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors mt-6 shadow-blue-500/30 shadow-lg">
                {isRegistering ? 'Criar Conta' : 'Entrar'}
              </button>
            </form>

            <div className="text-center mt-6">
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError('');
                }}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                {isRegistering ? 'Já tem uma conta? Fazer Login' : 'Não tem uma conta? Cadastre-se'}
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  };
  // --- FIM DO COMPONENTE DE LOGIN ---

  // Modal Tutorial B3 (sem alteração)
  const B3TutorialModal = () => (
    <Modal isOpen={isTutorialOpen} onClose={() => setIsTutorialOpen(false)} title="Como importar dados da B3" maxWidth="max-w-2xl">
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0">1</div>
          <div>
            <h4 className="font-bold text-slate-800">Acesse a Área do Investidor</h4>
            <p className="text-slate-600 text-sm mt-1">Entre no site oficial da B3 (b3.com.br) e faça login com seu CPF.</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0">2</div>
          <div>
            <h4 className="font-bold text-slate-800">Navegue até 'Extratos'</h4>
            <p className="text-slate-600 text-sm mt-1">No menu, procure por "Movimentação" ou "Extratos".</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0">3</div>
          <div>
            <h4 className="font-bold text-slate-800">Exporte para Excel</h4>
            <p className="text-slate-600 text-sm mt-1">Selecione o período desejado (recomendamos "Desde o início") e clique no botão "Exportar para Excel" (ícone verde).</p>
          </div>
        </div>
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg flex items-start gap-3">
          <AlertCircle className="text-amber-500 shrink-0" size={20} />
          <p className="text-sm text-amber-800">Importante: Não altere o arquivo baixado antes de importar. Nosso sistema espera o formato padrão da B3.</p>
        </div>
        <button onClick={() => setIsTutorialOpen(false)} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Entendi</button>
      </div>
    </Modal>
  );

  // Modal Preview Importação (sem alteração)
  const ImportPreviewModal = () => {
    const confirmImport = () => {
      setTransactions([...importData, ...transactions]);
      setImportData([]);
      setIsImportPreviewOpen(false);
    };

    return (
      <Modal isOpen={isImportPreviewOpen} onClose={() => setIsImportPreviewOpen(false)} title="Confirmar Importação" maxWidth="max-w-3xl">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-green-600 bg-green-50 p-4 rounded-lg">
            <CheckCircle2 size={20} />
            <span className="font-medium">Arquivo lido com sucesso! Encontramos {importData.length} novas movimentações.</span>
          </div>
          <p className="text-slate-600">Verifique os dados abaixo antes de confirmar a integração à sua carteira.</p>

          <div className="max-h-[300px] overflow-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 sticky top-0">
                <tr className="text-slate-500">
                  <th className="py-3 px-4 font-medium">Data</th>
                  <th className="py-3 px-4 font-medium">Tipo</th>
                  <th className="py-3 px-4 font-medium">Ativo</th>
                  <th className="py-3 px-4 font-medium text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {importData.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 px-4 text-slate-700">{tx.date}</td>
                    <td className="py-3 px-4"><span className={`font-bold text-xs px-2 py-1 rounded ${tx.type === 'COMPRA' ? 'bg-green-100 text-green-700' : tx.type === 'VENDA' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{tx.type}</span></td>
                    <td className="py-3 px-4 font-medium text-slate-700">{tx.asset}</td>
                    <td className="py-3 px-4 text-right text-slate-700">R$ {tx.value.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={() => setIsImportPreviewOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancelar</button>
            <button onClick={confirmImport} className="flex-2 w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"><CheckCircle2 size={18} /> Confirmar e Integrar</button>
          </div>
        </div>
      </Modal>
    );
  };

  // --- MODIFICADO: OnboardingView (Quiz Robusto de 7 Perguntas) ---
  const OnboardingView = () => {
    // --- QUIZ ROBUSTO DE 7 PERGUNTAS ---
    const questions = [
      { // Pilar 1: Objetivo
        id: 'objective',
        icon: Target,
        q: "1. Qual seu principal objetivo ao investir?",
        options: [
          { label: "Preservar meu patrimônio (Proteger da inflação).", score: 1 },
          { label: "Gerar renda passiva (Ex: Aluguéis, Dividendos).", score: 2 },
          { label: "Acumular patrimônio (Crescimento a longo prazo).", score: 3 }
        ]
      },
      { // Pilar 2: Horizonte de Tempo
        id: 'horizon',
        icon: History,
        q: "2. Por quanto tempo pretende manter o dinheiro investido?",
        options: [
          { label: "Menos de 2 anos (Curto Prazo).", score: 1 },
          { label: "De 2 a 5 anos (Médio Prazo).", score: 2 },
          { label: "Mais de 10 anos (Longo Prazo).", score: 3 }
        ]
      },
      { // Pilar 3: Tolerância ao Risco (Emocional)
        id: 'tolerance',
        icon: HeartPulse,
        q: "3. Seus investimentos caem 30% em um mês. O que você faz?",
        options: [
          { label: "Vendo tudo. Não durmo de noite.", score: 1 },
          { label: "Fico ansioso, mas não mexo em nada.", score: 2 },
          { label: "Compro mais. É uma ótima oportunidade.", score: 3 }
        ]
      },
      { // Pilar 4: Capacidade de Risco (Reserva)
        id: 'capacity_reserve',
        icon: Briefcase,
        q: "4. Você possui uma reserva de emergência?",
        options: [
          { label: "Não possuo reserva.", score: 1 },
          { label: "Tenho, mas cobre menos de 3 meses de custos.", score: 2 },
          { label: "Sim, tenho 6 meses ou mais de custos guardados.", score: 3 }
        ]
      },
      { // Pilar 4: Capacidade de Risco (Renda)
        id: 'capacity_income',
        icon: DollarSign,
        q: "5. Quanto da sua renda mensal você consegue poupar?",
        options: [
          { label: "Não consigo poupar atualmente.", score: 1 },
          { label: "Poupo até 15% da minha renda.", score: 2 },
          { label: "Poupo mais de 15% da minha renda.", score: 3 }
        ]
      },
      { // Pilar 5: Conhecimento (Experiência)
        id: 'knowledge_xp',
        icon: Brain,
        q: "6. Qual sua experiência com Renda Variável (Ações, FIIs, Cripto)?",
        options: [
          { label: "Nenhuma, estou começando agora.", score: 1 },
          { label: "Já investi, mas não acompanho muito.", score: 2 },
          { label: "Invisto ativamente e entendo os riscos.", score: 3 }
        ]
      },
      { // Pilar 5: Conhecimento (Produtos)
        id: 'knowledge_products',
        icon: BarChart2,
        q: "7. Qual destes investimentos te deixa mais confortável?",
        options: [
          { label: "Poupança ou Tesouro Selic (Segurança máxima).", score: 1 },
          { label: "Fundos Imobiliários (Renda mensal com alguma variação).", score: 2 },
          { label: "Ações de empresas ou Criptomoedas (Alto potencial e alto risco).", score: 3 }
        ]
      }
    ];

    const handleAnswer = (questionId, score) => {
      const newAnswers = { ...quizAnswers, [questionId]: score };
      setQuizAnswers(newAnswers);

      if (quizStep < questions.length - 1) {
        setQuizStep(quizStep + 1);
      } else {
        // --- LÓGICA DE CÁLCULO DO PERFIL (MAIS ROBUSTA) ---
        // 1. Calcula a pontuação total (Máx 21, Mín 7)
        const totalScore = Object.values(newAnswers).reduce((acc, val) => acc + val, 0);

        // 2. Lógica de definição
        // 7-11: Conservador (Até ~50% da pontuação)
        // 12-16: Moderado (Até ~75% da pontuação)
        // 17-21: Arrojado
        let profile = 'moderado';
        if (totalScore <= 11) profile = 'conservador';
        if (totalScore >= 17) profile = 'arrojado';

        // 3. Regra de Segurança:
        // Se a pessoa não tem reserva (q4=1) OU não tem experiência (q6=1)
        // ela NÃO PODE ser Arrojada, e no máximo Moderada.
        if ((newAnswers['capacity_reserve'] === 1 || newAnswers['knowledge_xp'] === 1) && profile === 'arrojado') {
          profile = 'moderado';
        }

        // 4. Regra de Segurança Máxima:
        // Se a pessoa não tolera risco (q3=1) E não tem experiência (q6=1)
        // ela DEVE ser Conservadora.
        if (newAnswers['tolerance'] === 1 && newAnswers['knowledge_xp'] === 1) {
          profile = 'conservador';
        }

        setUserProfile(profile);
        setCurrentView('hub');
      }
    };

    const currentQuestion = questions[quizStep];
    const CurrentIcon = currentQuestion.icon;

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-blue-900 mb-3">Descobrindo seu Perfil</h1>
            <p className="text-lg text-slate-600">Responda com honestidade para a melhor recomendação.</p>
          </div>
          <Card>
            <div className="mb-6 flex justify-between items-center text-sm font-medium text-slate-400">
              <span>Questão {quizStep + 1} de {questions.length}</span>
              <span className="text-blue-600">{Math.round(((quizStep + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mb-8 overflow-hidden">
              <div className="bg-blue-500 h-full transition-all duration-500 ease-out" style={{ width: `${((quizStep + 1) / questions.length) * 100}%` }}></div>
            </div>

            <div className="flex items-start gap-4 mb-6">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-full shrink-0">
                <CurrentIcon size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 ">{currentQuestion.q}</h2>
            </div>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(currentQuestion.id, opt.score)}
                  className="w-full p-4 text-left rounded-xl border-2 border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all font-medium text-slate-700 flex justify-between group"
                >
                  {opt.label}
                  <ChevronRight className="opacity-0 group-hover:opacity-100 text-blue-500 transition-opacity" />
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  };
  // --- FIM DA MODIFICAÇÃO ---

  // HubView (sem alteração)
  const HubView = () => (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-in fade-in duration-500">
      <header className="mb-12 text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">
          Olá, Investidor {RISK_PROFILES[userProfile]?.label}
        </h1>
        <p className="text-slate-600 text-lg">O seu hub central de aprendizado e controle.</p>
      </header>
      <div className="grid md:grid-cols-2 gap-6">
        <Card onClick={() => setCurrentView('dashboard')} className="h-64 flex flex-col items-center justify-center text-center gap-4 group hover:bg-blue-50 border-blue-100/50">
          <div className="p-5 bg-blue-100 text-blue-600 rounded-full group-hover:scale-110 transition-transform"><LayoutDashboard size={40} /></div>
          <div><h2 className="text-2xl font-bold text-slate-800">Meu Painel</h2><p className="text-slate-500 mt-2">Visão geral da carteira</p></div>
        </Card>
        <Card onClick={() => setCurrentView('analysis')} className="h-64 flex flex-col items-center justify-center text-center gap-4 group hover:bg-purple-50 border-purple-100/50">
          <div className="p-5 bg-purple-100 text-purple-600 rounded-full group-hover:scale-110 transition-transform"><HeartPulse size={40} /></div>
          <div><h2 className="text-2xl font-bold text-slate-800">Saúde da Carteira</h2><p className="text-slate-500 mt-2">Diagnóstico e Riscos</p></div>
        </Card>
        <Card onClick={() => setCurrentView('transactions')} className="h-64 flex flex-col items-center justify-center text-center gap-4 group hover:bg-green-50 border-green-100/50">
          <div className="p-5 bg-green-100 text-green-600 rounded-full group-hover:scale-110 transition-transform"><PlusCircle size={40} /></div>
          <div><h2 className="text-2xl font-bold text-slate-800">Registrar Operações</h2><p className="text-slate-500 mt-2">Consolidação de ativos</p></div>
        </Card>
        <Card onClick={() => setCurrentView('simulator')} className="h-64 flex flex-col items-center justify-center text-center gap-4 group hover:bg-amber-50 border-amber-100/50">
          <div className="p-5 bg-amber-100 text-amber-600 rounded-full group-hover:scale-110 transition-transform"><Target size={40} /></div>
          <div><h2 className="text-2xl font-bold text-slate-800">Simuladores</h2><p className="text-slate-500 mt-2">Projeção e Backtesting</p></div>
        </Card>
      </div>
    </div>
  );

  // --- RECONSTRUÍDO: COMPONENTE SIMULATORVIEW ---
  const SimulatorView = () => {
    const [simMode, setSimMode] = useState('future');

    // --- Estados da Projeção Futura ---
    const [futureAmount, setFutureAmount] = useState(10000);
    const [futureMonthlyContrib, setFutureMonthlyContrib] = useState(1000);
    const [futureYears, setFutureYears] = useState(10);
    const [futureAllocation, setFutureAllocation] = useState([
      { asset: 'CDI', percentage: 100 }
    ]);
    const [futureSearchTerm, setFutureSearchTerm] = useState('');
    const [futureScenario, setFutureScenario] = useState('moderado'); // <<< ADICIONADO

    // --- Estados do Backtesting ---
    const [btAmount, setBtAmount] = useState(10000);
    const [btYears, setBtYears] = useState(5);
    const [btMonthlyContrib, setBtMonthlyContrib] = useState(0);
    const [btAllocation, setBtAllocation] = useState([
      { asset: 'IBOV', percentage: 100 }
    ]);
    const [btSearchTerm, setBtSearchTerm] = useState('');

    // --- Lógica de Projeção Futura (REFEITA) ---
    const futureWeightedRate = useMemo(() => {
      if (futureAllocation.length === 0) return 0;
      const totalPct = futureAllocation.reduce((acc, item) => acc + item.percentage, 0);
      if (totalPct === 0) return 0;

      const weightedRate = futureAllocation.reduce((acc, item) => {
        // --- MODIFICADO ---
        const rates = FUTURE_PROJECTION_RATES[item.asset];
        const rate = rates ? rates[futureScenario] : 0; // Pega a taxa do cenário
        // --- FIM DA MODIFICAÇÃO ---
        return acc + (rate * (item.percentage / 100));
      }, 0);

      // Ajusta a taxa ponderada para o total (caso não seja 100%)
      return weightedRate * (100 / totalPct);
    }, [futureAllocation, futureScenario]); // <<< ADICIONADO futureScenario

    const futureData = useMemo(() => {
      const data = [];
      const P = futureAmount;
      const PMT = futureMonthlyContrib;
      const annualRate = futureWeightedRate;
      const monthlyRate = (1 + annualRate) ** (1 / 12) - 1;
      const totalMonths = futureYears * 12;

      let investido = P;
      let acumulado = P;

      data.push({ year: `Ano 0`, investido: Math.round(investido), total: Math.round(acumulado) });

      for (let m = 1; m <= totalMonths; m++) {
        investido += PMT;
        acumulado = (acumulado + PMT) * (1 + monthlyRate);

        // Adiciona ponto no gráfico a cada ano
        if (m % 12 === 0) {
          data.push({ year: `Ano ${m / 12}`, investido: Math.round(investido), total: Math.round(acumulado) });
        }
      }

      // Garante que o último ponto sempre apareça
      if (totalMonths % 12 !== 0) {
        data.push({ year: `Ano ${futureYears}`, investido: Math.round(investido), total: Math.round(acumulado) });
      }

      return data;
    }, [futureAmount, futureMonthlyContrib, futureYears, futureWeightedRate]);

    // --- LÓGICA DE BACKTESTING ---
    const { data: backtestData, finalResult: btFinalResult, finalInvested: btFinalInvested } = useMemo(() => {
      const backtestData = [];
      const annualContribution = btMonthlyContrib * 12;
      let assetHistories = {};
      let numYears = btYears;
      try {
        btAllocation.forEach(item => {
          const fullHistory = BACKTEST_DATA[item.asset].history;
          const slice = fullHistory.slice(Math.max(0, fullHistory.length - 1 - btYears));
          assetHistories[item.asset] = slice;
          numYears = slice.length;
        });
      } catch (e) {
        return { data: [], finalResult: 0, finalInvested: 0 };
      }
      if (numYears === 0 || btAllocation.length === 0) return { data: [], finalResult: 0, finalInvested: 0 };
      let totalInvested = btAmount;
      let portfolioUnits = {};
      btAllocation.forEach(item => {
        const initialPrice = assetHistories[item.asset][0];
        const initialValue = btAmount * (item.percentage / 100);
        portfolioUnits[item.asset] = initialValue / initialPrice;
      });
      backtestData.push({ year: `Ano 0`, value: Math.round(btAmount), investido: Math.round(btAmount) });
      for (let i = 1; i < numYears; i++) {
        let finalYearValue = 0;
        totalInvested += annualContribution;
        btAllocation.forEach(item => {
          const asset = item.asset;
          const newPrice = assetHistories[asset][i];
          if (annualContribution > 0) {
            const contributionValue = annualContribution * (item.percentage / 100);
            const newUnits = contributionValue / newPrice;
            portfolioUnits[asset] += newUnits;
          }
        });
        btAllocation.forEach(item => {
          const asset = item.asset;
          const price = assetHistories[asset][i];
          finalYearValue += portfolioUnits[asset] * price;
        });
        backtestData.push({ year: `Ano ${i}`, value: Math.round(finalYearValue), investido: Math.round(totalInvested) });
      }
      const finalResult = backtestData[backtestData.length - 1]?.value || 0;
      const finalInvested = backtestData[backtestData.length - 1]?.investido || 0;
      return { data: backtestData, finalResult, finalInvested };
    }, [btAllocation, btAmount, btMonthlyContrib, btYears]);
    // --- FIM DA LÓGICA DE BACKTESTING ---

    // --- Funções Auxiliares Comuns ---

    const autoBalance = (allocation) => {
      if (allocation.length === 0) return [];
      const equalPct = 100 / allocation.length;
      return allocation.map(item => ({ ...item, percentage: equalPct }));
    };

    const PRESETS = {
      equal: 'equal',
      seguro: { 'Renda Fixa': 70, 'FII': 20, 'Ação BR': 10, 'Cripto': 0 },
      moderado: { 'Renda Fixa': 40, 'FII': 20, 'Ação BR': 30, 'Cripto': 10 },
      arriscado: { 'Renda Fixa': 10, 'FII': 10, 'Ação BR': 50, 'Cripto': 30 }
    };

    const applyPreset = (presetName, allocation, setAllocation) => {
      const preset = PRESETS[presetName];
      if (preset === 'equal' || allocation.length === 0) {
        setAllocation(autoBalance(allocation));
        return;
      }
      let totalScore = 0;
      const scoredAlloc = allocation.map(item => {
        const type = BACKTEST_DATA[item.asset].type;
        const score = preset[type] || 0;
        totalScore += score;
        return { ...item, score };
      });
      if (totalScore === 0) {
        setAllocation(autoBalance(allocation));
        return;
      }
      let newAlloc = scoredAlloc.map(item => ({
        asset: item.asset,
        percentage: (item.score / totalScore) * 100
      }));
      const total = newAlloc.reduce((acc, i) => acc + i.percentage, 0);
      if (total < 100 && newAlloc.length > 0) {
        newAlloc[0].percentage += (100 - total);
      }
      setAllocation(newAlloc);
    };

    // --- Lógica Específica da PROJEÇÃO FUTURA ---
    const futureTotalAddedPercentage = futureAllocation.reduce((acc, item) => acc + item.percentage, 0);
    const futureAvailableAssets = useMemo(() =>
      Object.keys(BACKTEST_DATA).filter(key => !futureAllocation.find(item => item.asset === key) && FUTURE_PROJECTION_RATES[key] !== undefined)
      , [futureAllocation]);
    const futureFilteredAvailableAssets = useMemo(() => {
      if (!futureSearchTerm) return [];
      const term = futureSearchTerm.toLowerCase();
      return futureAvailableAssets.filter(key =>
        key.toLowerCase().includes(term) ||
        BACKTEST_DATA[key].name.toLowerCase().includes(term)
      );
    }, [futureSearchTerm, futureAvailableAssets]);
    const handleFutureAddAsset = (assetKeyToAdd) => {
      if (!assetKeyToAdd || futureAllocation.find(item => item.asset === assetKeyToAdd)) return;
      const newAllocation = [...futureAllocation, { asset: assetKeyToAdd, percentage: 0 }];
      setFutureAllocation(autoBalance(newAllocation));
      setFutureSearchTerm('');
    };
    const handleFutureRemoveAsset = (assetToRemove) => {
      let newAllocation = futureAllocation.filter(item => item.asset !== assetToRemove);
      if (newAllocation.length === 0) {
        setFutureAllocation([]);
      } else {
        newAllocation = autoBalance(newAllocation);
        setFutureAllocation(newAllocation);
      }
    };
    const handleFuturePercentageChange = (assetToUpdate, newPercentage) => {
      const val = Math.max(0, Math.min(100, Number(newPercentage || 0)));
      const newAlloc = futureAllocation.map(item =>
        item.asset === assetToUpdate ? { ...item, percentage: val } : item
      );
      setFutureAllocation(newAlloc);
    };

    // --- Lógica Específica do BACKTESTING ---
    const btTotalAddedPercentage = btAllocation.reduce((acc, item) => acc + item.percentage, 0);
    const btAvailableAssets = useMemo(() =>
      Object.keys(BACKTEST_DATA).filter(key => !btAllocation.find(item => item.asset === key))
      , [btAllocation]);
    const btFilteredAvailableAssets = useMemo(() => {
      if (!btSearchTerm) return [];
      const term = btSearchTerm.toLowerCase();
      return btAvailableAssets.filter(key =>
        key.toLowerCase().includes(term) ||
        BACKTEST_DATA[key].name.toLowerCase().includes(term)
      );
    }, [btSearchTerm, btAvailableAssets]);
    const handleBtAddAsset = (assetKeyToAdd) => {
      if (!assetKeyToAdd || btAllocation.find(item => item.asset === assetKeyToAdd)) return;
      const newAllocation = [...btAllocation, { asset: assetKeyToAdd, percentage: 0 }];
      setBtAllocation(autoBalance(newAllocation));
      setBtSearchTerm('');
    };
    const handleBtRemoveAsset = (assetToRemove) => {
      let newAllocation = btAllocation.filter(item => item.asset !== assetToRemove);
      if (newAllocation.length === 0) {
        setBtAllocation([]);
      } else {
        newAllocation = autoBalance(newAllocation);
        setBtAllocation(newAllocation);
      }
    };
    const handleBtPercentageChange = (assetToUpdate, newPercentage) => {
      const val = Math.max(0, Math.min(100, Number(newPercentage || 0)));
      const newAlloc = btAllocation.map(item =>
        item.asset === assetToUpdate ? { ...item, percentage: val } : item
      );
      setBtAllocation(newAlloc);
    };


    // --- Análise de Perfil (Dicas) - BACKTEST ---
    const btPortfolioAnalysis = useMemo(() => {
      if (btAllocation.length === 0) {
        return { profile: 'Vazio', suggestion: 'Sua carteira de simulação está vazia. Adicione ativos na Etapa 1 para começar.', color: 'slate' };
      }
      const total = btTotalAddedPercentage;
      if (total < 99.9 || total > 100.1) {
        return { profile: 'Incompleto', suggestion: `Sua alocação soma ${total.toFixed(0)}%. Ajuste os valores para somar 100%.`, color: 'slate' };
      }

      const types = new Set();
      let hasRF = false;
      let hasRV = false;

      btAllocation.forEach(item => {
        if (item.percentage > 0) {
          const type = BACKTEST_DATA[item.asset].type;
          types.add(type);
          if (type === 'Renda Fixa') hasRF = true;
          if (type === 'Ação BR' || type === 'Cripto') hasRV = true;
        }
      });

      if (types.size === 1) {
        const singleType = types.values().next().value;
        return { profile: 'Concentrado', suggestion: `Sua carteira está 100% em ${singleType}. Considere diversificar com outras classes de ativos para reduzir o risco.`, color: 'amber' };
      }

      if (!hasRF && hasRV) {
        return { profile: 'Arriscado', suggestion: `Perfil focado em crescimento. Adicionar 'Renda Fixa' (CDI) pode balancear sua carteira e proteger em momentos de queda.`, color: 'red' };
      }

      if (hasRF && !hasRV) {
        return { profile: 'Iniciante', suggestion: `Boa base em Renda Fixa/FIIs. Considere adicionar 'Ação BR' (como IBOV) para buscar maior crescimento.`, color: 'blue' };
      }

      return { profile: 'Moderado', suggestion: 'Carteira bem diversificada entre Renda Fixa e Variável. Bom equilíbrio!', color: 'green' };

    }, [btAllocation, btTotalAddedPercentage]);

    // Mapeamento de cor para o analysis
    const analysisColorMap = {
      slate: { bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-700', icon: <AlertCircle size={20} /> },
      amber: { bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-700', icon: <AlertTriangle size={20} /> },
      red: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', icon: <AlertTriangle size={20} /> },
      blue: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', icon: <HelpCircle size={20} /> },
      green: { bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700', icon: <CheckCircle2 size={20} /> },
    };
    const btAnalysisColors = analysisColorMap[btPortfolioAnalysis.color];

    // --- ADICIONADO: Estilo do cenário de projeção ---
    const scenarioStyle = {
      pessimista: { text: 'text-red-700', border: 'border-red-400', bg: 'bg-red-50' },
      moderado: { text: 'text-blue-700', border: 'border-blue-400', bg: 'bg-blue-50' },
      otimista: { text: 'text-green-700', border: 'border-green-400', bg: 'bg-green-50' },
    };
    const currentScenarioStyle = scenarioStyle[futureScenario] || scenarioStyle.moderado;
    // --- FIM DA ANÁLISE ---


    // --- JSX (Interface do Simulador) ---
    return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        {/* Seletor de Modo (Projeção / Backtest) */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Simuladores</h1>
          <div className="bg-slate-100 p-1 rounded-lg flex">
            <button onClick={() => setSimMode('future')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${simMode === 'future' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500'}`}>Projeção Futura</button>
            <button onClick={() => setSimMode('backtest')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${simMode === 'backtest' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500'}`}>Backtesting</button>
          </div>
        </div>

        {/* --- MODO: PROJEÇÃO FUTURA (REFEITO) --- */}
        {simMode === 'future' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Card 1: Parâmetros (Novo) */}
            <Card className="h-fit space-y-6">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><Settings size={18} className="text-slate-400" /> Parâmetros Futuros</h3>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Aporte Inicial (R$ {futureAmount})</label>
                <input type="range" min="1000" max="100000" step="1000" value={futureAmount} onChange={(e) => setFutureAmount(Number(e.target.value))} className="w-full accent-blue-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Aporte Mensal (R$ {futureMonthlyContrib})</label>
                <input type="range" min="0" max="5000" step="100" value={futureMonthlyContrib} onChange={(e) => setFutureMonthlyContrib(Number(e.target.value))} className="w-full accent-blue-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Período ({futureYears} anos)</label>
                <input type="range" min="1" max="30" step="1" value={futureYears} onChange={(e) => setFutureYears(Number(e.target.value))} className="w-full accent-blue-600" />
              </div>

              {/* ADICIONADO: Seletor de Cenário */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Cenário de Projeção</label>
                {/* --- MODIFICADO: 'gap-1', 'text-xs' (texto menor) e 'whitespace-nowrap' (sem quebra de linha) --- */}
                <div className="bg-slate-100 p-1 rounded-lg grid grid-cols-3 gap-1">
                  <button onClick={() => setFutureScenario('pessimista')} className={`px-1 py-2 rounded-md text-xs font-medium transition-all text-center whitespace-nowrap ${futureScenario === 'pessimista' ? 'bg-white shadow-sm text-red-700' : 'text-slate-500'}`}>Pessimista</button>
                  <button onClick={() => setFutureScenario('moderado')} className={`px-1 py-2 rounded-md text-xs font-medium transition-all text-center whitespace-nowrap ${futureScenario === 'moderado' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500'}`}>Moderado</button>
                  <button onClick={() => setFutureScenario('otimista')} className={`px-1 py-2 rounded-md text-xs font-medium transition-all text-center whitespace-nowrap ${futureScenario === 'otimista' ? 'bg-white shadow-sm text-green-700' : 'text-slate-500'}`}>Otimista</button>
                </div>
              </div>

              {/* ETAPA 1: Selecionar Ativos */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800">1. Selecione os Ativos</h4>
                <div className="relative">
                  <input
                    type="text"
                    value={futureSearchTerm}
                    onChange={(e) => setFutureSearchTerm(e.target.value)}
                    placeholder={futureAvailableAssets.length > 0 ? "Digite o nome ou ticker..." : "Todos os ativos selecionados"}
                    className="w-full p-2 rounded-lg border border-slate-300"
                    disabled={futureAvailableAssets.length === 0}
                  />
                  {futureSearchTerm && futureFilteredAvailableAssets.length > 0 && (
                    <div className="absolute top-full mt-1 left-0 w-full bg-white border border-slate-300 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
                      {futureFilteredAvailableAssets.map(assetKey => (
                        <button
                          key={assetKey}
                          onClick={() => handleFutureAddAsset(assetKey)}
                          className="block w-full text-left p-3 hover:bg-slate-100 transition-colors"
                        >
                          <strong className="text-blue-700">{assetKey}</strong>
                          <span className="text-sm text-slate-600 ml-2">- {BACKTEST_DATA[assetKey].name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-2 pt-2">
                  {futureAllocation.map(item => (
                    <div key={item.asset} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                      <span className="font-medium text-slate-700">{BACKTEST_DATA[item.asset].name}</span>
                      <button onClick={() => handleFutureRemoveAsset(item.asset)} className="text-red-400 hover:text-red-600">
                        <XCircle size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* ETAPA 2: Definir Percentuais */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800">2. Defina os Percentuais</h4>
                {futureAllocation.length === 0 ? (
                  <div className="p-4 bg-slate-50 rounded-lg text-center text-sm text-slate-500">
                    <p>Adicione pelo menos um ativo na Etapa 1.</p>
                  </div>
                ) : (
                  <>
                    <div className="text-sm text-slate-500 -mt-2">Use um preset ou ajuste manualmente.</div>
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => applyPreset('equal', futureAllocation, setFutureAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200">Dist. Igual</button>
                      <button onClick={() => applyPreset('seguro', futureAllocation, setFutureAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">Seguro</button>
                      <button onClick={() => applyPreset('moderado', futureAllocation, setFutureAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200">Moderado</button>
                      <button onClick={() => applyPreset('arriscado', futureAllocation, setFutureAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-red-100 text-red-700 hover:bg-red-200">Arrojado</button>
                    </div>
                    <div className="space-y-3 pt-2">
                      {futureAllocation.map(item => (
                        <div key={item.asset}>
                          <label className="text-sm font-medium text-slate-600">{BACKTEST_DATA[item.asset].name}</label>
                          <div className="flex gap-2 items-center">
                            <input type="range" min="0" max="100" value={item.percentage} onChange={(e) => handleFuturePercentageChange(item.asset, e.target.value)} className="w-full accent-blue-600 h-2" />
                            <input type="number" min="0" max="100" value={item.percentage.toFixed(0)} onChange={(e) => handleFuturePercentageChange(item.asset, e.target.value)} className="p-1 w-16 rounded-lg border border-slate-200 text-center" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="font-bold text-right mt-2 text-lg">
                      Total: {futureTotalAddedPercentage.toFixed(0)}%
                      {(futureTotalAddedPercentage < 99.9 || futureTotalAddedPercentage > 100.1) ? (
                        <span className="text-red-600 ml-2 font-medium text-sm">(Deve ser 100%)</span>
                      ) : (
                        <span className="text-green-600 ml-2"><CheckCircle2 size={18} className="inline-block relative -top-px" /></span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Card 2: Resultado Projeção */}
            <Card className="lg:col-span-2">
              <h3 className="font-bold text-lg text-slate-800 mb-6">Resultado Projeção</h3>

              {/* MODIFICADO: Bloco de Análise da Projeção com Cenário */}
              <div className={`p-4 rounded-lg mb-6 border-l-4 ${futureAllocation.length === 0 || (futureTotalAddedPercentage < 99.9 || futureTotalAddedPercentage > 100.1) ? 'bg-slate-50 border-slate-300' : `${currentScenarioStyle.bg} ${currentScenarioStyle.border}`}`}>
                <h4 className={`font-bold text-lg flex items-center gap-2 ${futureAllocation.length === 0 ? 'text-slate-700' : currentScenarioStyle.text}`}>
                  <Zap size={20} />
                  {/* MODIFICADO: Título dinâmico */}
                  {futureAllocation.length === 0 ? "Projeção da Carteira" : `Cenário: ${futureScenario.charAt(0).toUpperCase() + futureScenario.slice(1)}`}
                </h4>
                {(futureAllocation.length === 0 || (futureTotalAddedPercentage < 99.9 || futureTotalAddedPercentage > 100.1)) ? (
                  <p className="text-sm text-slate-700 mt-1">Ajuste sua carteira para 100% para ver a projeção de retorno.</p>
                ) : (
                  // --- MODIFICADO: Adicionada a justificação ---
                  <div className="space-y-2 mt-1">
                    <p className="text-sm text-slate-700">
                      A taxa de retorno anual esperada para esta carteira é de <strong className={currentScenarioStyle.text}>{(futureWeightedRate * 100).toFixed(1)}%</strong>.
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Justificativa:</strong> {SCENARIO_EXPLANATIONS[futureScenario]}
                    </p>
                  </div>
                  // --- FIM DA MODIFICAÇÃO ---
                )}
              </div>

              {/* Gráfico */}
              {(futureAllocation.length === 0 || (futureTotalAddedPercentage < 99.9 || futureTotalAddedPercentage > 100.1)) ? (
                <div className="h-[250px] flex flex-col items-center justify-center text-center bg-slate-50 rounded-lg p-4">
                  <AlertCircle className="text-slate-500" size={32} />
                  <p className="font-medium text-slate-700 mt-4">Complete a alocação da carteira para 100%.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={futureData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" /><XAxis dataKey="year" axisLine={false} tickLine={false} /><YAxis tickFormatter={(v) => `${v / 1000}k`} axisLine={false} tickLine={false} /><Tooltip formatter={(val) => `R$ ${val.toLocaleString('pt-BR')}`} /><Area type="monotone" dataKey="investido" stackId="1" stroke="#94a3b8" fill="#cbd5e1" name="Total Investido" /><Area type="monotone" dataKey="total" stackId="2" stroke="#3b82f6" fill="#93c5fd" name="Total Acumulado" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {/* Métricas */}
              <div className="mt-6 flex flex-col md:flex-row justify-around text-center bg-slate-50 p-4 rounded-xl gap-4">
                <div><p className="text-slate-500 text-sm">Total Investido</p><p className="text-xl font-bold text-slate-700">R$ {futureData[futureData.length - 1]?.investido.toLocaleString('pt-BR')}</p></div>
                <div><p className="text-slate-500 text-sm">Valor Acumulado</p><p className="text-2xl font-bold text-blue-600">R$ {futureData[futureData.length - 1]?.total.toLocaleString('pt-BR')}</p></div>
              </div>
            </Card>
          </div>
        ) : (
          /* --- MODO: BACKTESTING --- */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Card 1: Parâmetros */}
            <Card className="h-fit space-y-6">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><History size={18} className="text-slate-400" /> Parâmetros Passados</h3>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Aporte Inicial (R$ {btAmount})</label>
                <input type="range" min="1000" max="100000" step="1000" value={btAmount} onChange={(e) => setBtAmount(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Aporte Mensal (R$ {btMonthlyContrib})</label>
                <input type="range" min="0" max="5000" step="100" value={btMonthlyContrib} onChange={(e) => setBtMonthlyContrib(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Anos Atrás ({btYears} anos)</label>
                <input type="range" min="1" max="10" step="1" value={btYears} onChange={(e) => setBtYears(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>

              {/* ETAPA 1: Selecionar Ativos */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800">1. Selecione os Ativos</h4>

                {/* Campo de Busca Autocomplete */}
                <div className="relative">
                  <input
                    type="text"
                    value={btSearchTerm}
                    onChange={(e) => setBtSearchTerm(e.target.value)}
                    placeholder={btAvailableAssets.length > 0 ? "Digite o nome ou ticker..." : "Todos os ativos selecionados"}
                    className="w-full p-2 rounded-lg border border-slate-300"
                    disabled={btAvailableAssets.length === 0}
                  />

                  {/* Dropdown de Autocomplete */}
                  {btSearchTerm && btFilteredAvailableAssets.length > 0 && (
                    <div className="absolute top-full mt-1 left-0 w-full bg-white border border-slate-300 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
                      {btFilteredAvailableAssets.map(assetKey => (
                        <button
                          key={assetKey}
                          onClick={() => handleBtAddAsset(assetKey)}
                          className="block w-full text-left p-3 hover:bg-slate-100 transition-colors"
                        >
                          <strong className="text-purple-700">{assetKey}</strong>
                          <span className="text-sm text-slate-600 ml-2">- {BACKTEST_DATA[assetKey].name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Mensagem de "Nenhum resultado" */}
                  {btSearchTerm && btFilteredAvailableAssets.length === 0 && btAvailableAssets.length > 0 && (
                    <div className="absolute top-full mt-1 left-0 w-full bg-white border border-slate-200 rounded-lg shadow-lg z-20 p-3">
                      <p className="text-sm text-slate-500 text-center">Nenhum ativo encontrado.</p>
                    </div>
                  )}
                </div>

                {/* Lista de Ativos Adicionados */}
                <div className="space-y-2 pt-2">
                  {btAllocation.map(item => (
                    <div key={item.asset} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                      <span className="font-medium text-slate-700">{BACKTEST_DATA[item.asset].name}</span>
                      <button onClick={() => handleBtRemoveAsset(item.asset)} className="text-red-400 hover:text-red-600">
                        <XCircle size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* ETAPA 2: Definir Percentuais */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-800">2. Defina os Percentuais</h4>

                {btAllocation.length === 0 ? (
                  <div className="p-4 bg-slate-50 rounded-lg text-center text-sm text-slate-500">
                    <p>Adicione pelo menos um ativo na Etapa 1 para definir os percentuais.</p>
                  </div>
                ) : (
                  <>
                    <div className="text-sm text-slate-500 -mt-2">Use um preset ou ajuste manually.</div>

                    {/* Botões de Preset */}
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => applyPreset('equal', btAllocation, setBtAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200">Dist. Igual</button>
                      <button onClick={() => applyPreset('seguro', btAllocation, setBtAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">Seguro</button>
                      <button onClick={() => applyPreset('moderado', btAllocation, setBtAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200">Moderado</button>
                      <button onClick={() => applyPreset('arriscado', btAllocation, setBtAllocation)} className="text-xs font-medium px-3 py-1 rounded-full bg-red-100 text-red-700 hover:bg-red-200">Arrojado</button>
                    </div>

                    {/* Sliders Manuais */}
                    <div className="space-y-3 pt-2">
                      {btAllocation.map(item => (
                        <div key={item.asset}>
                          <label className="text-sm font-medium text-slate-600">{BACKTEST_DATA[item.asset].name}</label>
                          <div className="flex gap-2 items-center">
                            <input type="range" min="0" max="100" value={item.percentage} onChange={(e) => handleBtPercentageChange(item.asset, e.target.value)} className="w-full accent-purple-600 h-2" />
                            <input type="number" min="0" max="100" value={item.percentage.toFixed(0)} onChange={(e) => handleBtPercentageChange(item.asset, e.target.value)} className="p-1 w-16 rounded-lg border border-slate-200 text-center" />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Totalizador */}
                    <div className="font-bold text-right mt-2 text-lg">
                      Total: {btTotalAddedPercentage.toFixed(0)}%
                      {(btTotalAddedPercentage < 99.9 || btTotalAddedPercentage > 100.1) ? (
                        <span className="text-red-600 ml-2 font-medium text-sm">(Deve ser 100%)</span>
                      ) : (
                        <span className="text-green-600 ml-2"><CheckCircle2 size={18} className="inline-block relative -top-px" /></span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Card 2: Resultado */}
            <Card className="lg:col-span-2">
              <h3 className="font-bold text-lg text-slate-800 mb-2">Resultado do Backtest da Carteira</h3>
              <p className="text-slate-500 mb-6">"Se eu tivesse investido R$ {btAmount.toLocaleString('pt-BR')} (e R$ {btMonthlyContrib}/mês) há {btYears} anos..."</p>

              {/* --- Bloco de Análise de Perfil (Dicas) --- */}
              <div className={`p-4 rounded-lg mb-6 border-l-4 ${btAnalysisColors.bg} ${btAnalysisColors.border}`}>
                <h4 className={`font-bold text-lg flex items-center gap-2 ${btAnalysisColors.text}`}>
                  {btAnalysisColors.icon}
                  {btPortfolioAnalysis.profile === 'Incompleto' ? 'Análise de Perfil' : `Perfil Simulado: ${btPortfolioAnalysis.profile}`}
                </h4>
                <p className="text-sm text-slate-700 mt-1">{btPortfolioAnalysis.suggestion}</p>
              </div>

              {/* Gráfico (Desabilitado se total != 100% ou vazio) */}
              {btAllocation.length === 0 ? (
                <div className="h-[250px] flex flex-col items-center justify-center text-center bg-slate-50 rounded-lg p-4">
                  <PieChartIcon className="text-slate-500" size={32} />
                  <p className="font-medium text-slate-700 mt-4">Carteira de simulação vazia.</p>
                  <p className="text-sm text-slate-500">Adicione ativos na Etapa 1.</p>
                </div>
              ) : (btTotalAddedPercentage < 99.9 || btTotalAddedPercentage > 100.1) ? (
                <div className="h-[250px] flex flex-col items-center justify-center text-center bg-slate-50 rounded-lg p-4">
                  <AlertCircle className="text-slate-500" size={32} />
                  <p className="font-medium text-slate-700 mt-4">A alocação da carteira deve somar 100%.</p>
                  <p className="text-sm text-slate-500">Total atual: {btTotalAddedPercentage.toFixed(0)}%</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={backtestData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => `${v / 1000}k`} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                    <Tooltip formatter={(val) => `R$ ${val.toLocaleString('pt-BR')}`} />
                    <Legend />
                    <Area type="monotone" dataKey="investido" stackId="1" stroke="#94a3b8" fill="#cbd5e1" name="Total Investido" />
                    <Area type="monotone" dataKey="value" stackId="2" stroke="#8b5cf6" fill="#c084fc" name="Valor da Posição" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {/* Métricas de Resultado */}
              <div className="mt-6 flex flex-col md:flex-row justify-around text-center bg-slate-50 p-4 rounded-xl gap-4">
                <div><p className="text-slate-500 text-sm">Total Investido</p><p className="text-xl font-bold text-slate-700">R$ {btFinalInvested.toLocaleString('pt-BR')}</p></div>
                <div><p className="text-slate-500 text-sm">Valor Hoje (Simulado)</p><p className={`text-2xl font-bold ${btFinalResult >= btFinalInvested ? 'text-green-600' : 'text-red-600'}`}>R$ {Math.round(btFinalResult).toLocaleString('pt-BR')}</p></div>
                <div><p className="text-slate-500 text-sm">Rentabilidade</p><p className={`text-xl font-bold ${btFinalResult >= btFinalInvested ? 'text-green-600' : 'text-red-600'}`}>{btFinalInvested > 0 ? (((btFinalResult / btFinalInvested) - 1) * 100).toFixed(1) : 0}%</p></div>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  };
  // --- FIM DA MODIFICAÇÃO DO SIMULATORVIEW ---

  // --- MODIFICADO: EducationView agora é interativo com 3 NÍVEIS ---
  const EducationView = () => {
    // --- Estado de Navegação ---
    const [view, setView] = useState('list'); // 'list', 'module', 'lesson', 'quiz'
    const [selectedModuleId, setSelectedModuleId] = useState(null);
    const [selectedLessonId, setSelectedLessonId] = useState(null);
    const [quizAnswers, setQuizAnswers] = useState({}); // Respostas do quiz do módulo
    const [quizResult, setQuizResult] = useState(null); // 'passed', 'failed'

    // --- Derivação de Estado ---
    // Recalcula o progresso com base no estado `eduModules`
    const modulesWithProgress = useMemo(() => {
      return eduModules.map(mod => {
        // --- LÓGICA DE PROGRESSO MODIFICADA ---
        // Agora, o progresso só é 100% se TODAS as aulas estiverem 'done'
        const lessonsDone = mod.lessons.filter(l => l.done).length;
        const totalLessons = mod.lessons.length;
        let progress = 0;
        if (totalLessons > 0) {
          progress = Math.round((lessonsDone / totalLessons) * 100);
        }

        // Se o quiz existir e não tiver sido passado, o progresso máximo é 99%
        if (mod.quiz && progress === 100 && !mod.quizPassed) {
          progress = 99;
        }

        return { ...mod, progress };
      });
    }, [eduModules]);

    const selectedModule = modulesWithProgress.find(m => m.id === selectedModuleId);
    const selectedLesson = selectedModule?.lessons.find(l => l.id === selectedLessonId);

    // --- Handlers ---
    const handleSelectModule = (module) => {
      setSelectedModuleId(module.id);
      setView('module');
      setQuizResult(null); // Reseta resultado do quiz ao entrar em um módulo
      setQuizAnswers({}); // Reseta respostas
    };

    const handleSelectLesson = (lesson) => {
      setSelectedLessonId(lesson.id);
      setView('lesson');
    };

    const handleCompleteLesson = () => {
      let nextLesson = null;
      let isLastLesson = false;

      // Atualiza o estado dos módulos
      const newEduModules = eduModules.map(mod => {
        if (mod.id !== selectedModuleId) return mod;

        let foundCurrent = false;
        const newLessons = mod.lessons.map(les => {
          if (les.id === selectedLessonId) {
            foundCurrent = true;
            return { ...les, done: true };
          }
          if (foundCurrent && !nextLesson) {
            nextLesson = les; // Pega a próxima lição
          }
          return les;
        });

        // Verifica se era a última lição
        if (foundCurrent && !nextLesson) {
          isLastLesson = true;
        }

        return { ...mod, lessons: newLessons };
      });

      setEduModules(newEduModules); // Salva o progresso

      // --- LÓGICA DE NAVEGAÇÃO MODIFICADA ---
      if (nextLesson) {
        setSelectedLessonId(nextLesson.id);
        // Permanece na view 'lesson'
      } else if (isLastLesson && selectedModule.quiz) {
        // Se for a última aula E tiver um quiz, vai para o quiz
        setView('quiz');
      } else {
        // Se for a última aula e não tiver quiz, volta ao módulo
        setView('module');
      }
      // --- FIM DA MODIFICAÇÃO ---
    };

    // --- ADICIONADO: Handlers do Quiz do Módulo ---
    const handleQuizAnswer = (qIndex, answer) => {
      setQuizAnswers({
        ...quizAnswers,
        [qIndex]: answer
      });
    };

    const handleSubmitQuiz = () => {
      const quiz = selectedModule.quiz;
      let score = 0;
      quiz.questions.forEach((q, index) => {
        if (quizAnswers[index] === q.correctAnswer) {
          score++;
        }
      });

      if (score >= quiz.minToPass) {
        setQuizResult('passed');
        // Marca o quiz como passado no estado principal
        const newEduModules = eduModules.map(mod =>
          mod.id === selectedModuleId ? { ...mod, quizPassed: true } : mod
        );
        setEduModules(newEduModules);
      } else {
        setQuizResult('failed');
      }
    };
    // --- FIM DA ADIÇÃO ---


    // --- Sub-componente: TELA DA AULA (MODIFICADO) ---
    const LessonDetailView = ({ module, lesson, onBack }) => {
      const lessonIndex = module.lessons.findIndex(l => l.id === lesson.id);
      const isLastLesson = lessonIndex === module.lessons.length - 1;

      return (
        <div className="animate-in fade-in duration-300">
          <button onClick={onBack} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 mb-4">
            <ChevronLeft size={16} />
            Voltar para {module.title}
          </button>
          <Card>
            <span className="text-sm font-semibold text-blue-600">{module.title}</span>
            <h1 className="text-3xl font-bold text-slate-800 mt-1 mb-6">{lesson.title}</h1>

            {/* Conteúdo da Aula */}
            <div className="prose max-w-none text-slate-700 space-y-4">
              {/* O conteúdo é um parágrafo simples, vamos formatá-lo */}
              {lesson.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              {/* Conteúdo de exemplo */}
              <h2 className="text-2xl font-bold text-slate-800 pt-4">Subtítulo de Exemplo</h2>
              <p>Este é um parágrafo adicional para simular um conteúdo de aula mais longo. A formatação é controlada por classes normais do Tailwind.</p>
              <ul className="list-disc list-inside space-y-1 pl-4">
                <li>Item de lista 1</li>
                <li>Item de lista 2</li>
              </ul>
              <p>O importante é que, ao clicar no botão abaixo, você marcará esta aula como concluída e avançará.</p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between gap-4">
              <button
                onClick={handleCompleteLesson}
                className="w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                {/* --- LÓGICA DO BOTÃO MODIFICADA --- */}
                {isLastLesson && module.quiz ? (
                  <>Fazer o Quiz <ChevronRightCircle size={18} /></>
                ) : isLastLesson ? (
                  <>Concluir Módulo <CheckCircle2 size={18} /></>
                ) : (
                  <>Próxima Aula <ChevronRightCircle size={18} /></>
                )}
                {/* --- FIM DA MODIFICAÇÃO --- */}
              </button>
            </div>
          </Card>
        </div>
      );
    };

    // --- Sub-componente: LISTA DE AULAS (sem alteração) ---
    const ModuleDetailView = ({ module, onBack, onSelectLesson }) => (
      <div className="animate-in fade-in duration-300">
        <button onClick={onBack} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 mb-4">
          <ChevronLeft size={16} />
          Voltar para todos os módulos
        </button>

        <Card>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 mb-2">{module.title}</h1>
              <p className="text-slate-600">{module.description}</p>
            </div>
            <div className={`p-3 rounded-xl ${module.progress === 100 ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              {module.progress === 100 ? <CheckCircle2 size={24} /> : <School size={24} />}
            </div>
          </div>

          <div className="flex items-center gap-4 mt-6 mb-8">
            <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className={`h-full ${module.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${module.progress}%` }}></div>
            </div>
            <span className="text-sm font-medium text-slate-600">{module.progress}% Completo</span>
          </div>

          <h3 className="text-xl font-bold text-slate-800 mb-4">Aulas do Módulo</h3>
          <div className="space-y-3">
            {module.lessons.map((lesson) => (
              <div
                key={lesson.id}
                onClick={() => onSelectLesson(lesson)} // <<< onClick aqui
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${lesson.done ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                    {lesson.done ? <CheckCircle2 size={18} /> : <Book size={18} />}
                  </div>
                  <div>
                    <h4 className={`font-medium ${lesson.done ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{lesson.title}</h4>
                    <span className="text-sm text-slate-400">{lesson.duration}</span>
                  </div>
                </div>
                <PlayCircle size={24} className={`text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity ${lesson.done ? 'hidden' : 'block'}`} />
              </div>
            ))}
          </div>

          {/* ADICIONADO: Botão para ir ao Quiz se as aulas estiverem completas */}
          {module.quiz && module.progress >= 99 && !module.quizPassed && (
             <div className="mt-8 pt-6 border-t border-slate-200">
                <button 
                  onClick={() => setView('quiz')}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  Fazer o Quiz de Conclusão
                  <ChevronRightCircle size={18} />
                </button>
             </div>
          )}
        </Card>
      </div>
    );

    // --- Sub-componente: LISTA DE MÓDULOS (CORRIGIDO O LAYOUT) ---
    const ModuleListView = ({ onSelectModule }) => (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Centro de Aprendizado</h1>
          <p className="text-slate-600">Conteúdos personalizados para evoluir sua jornada de investidor.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {modulesWithProgress.map(mod => ( // Usa o estado calculado
            <Card
              key={mod.id}
              onClick={!mod.locked ? () => onSelectModule(mod) : undefined}
              // --- CORREÇÃO DE LAYOUT ---
              className={`relative overflow-hidden group ${mod.locked ? 'opacity-75 bg-slate-50' : 'hover:border-blue-300 cursor-pointer'} flex flex-col justify-between`}
            >
              {/* Div para o conteúdo principal */}
              <div>
                {mod.locked && (
                  <div className="absolute inset-0 bg-slate-100/50 backdrop-blur-[1px] flex items-center justify-center z-10">
                    <Lock className="text-slate-400" size={32} />
                  </div>
                )}
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${mod.progress === 100 ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                    {mod.progress === 100 ? <CheckCircle2 size={24} /> : <School size={24} />}
                  </div>
                  <span className="text-sm font-bold text-slate-400">{mod.lessons.length} aulas</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{mod.title}</h3>
                <p className="text-sm text-slate-500 mb-4">{mod.description}</p>
              </div>

              {/* Div para a barra de progresso e o botão */}
              <div className="mt-6"> {/* Garante que este bloco vá para o final */}
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className={`h-full ${mod.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${mod.progress}%` }}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-600">{mod.progress}%</span>
                </div>
                {!mod.locked && (
                  // --- CORREÇÃO DE LAYOUT ---
                  // Removido 'absolute', 'bottom-6', etc. Adicionado 'mt-4'
                  // O botão só aparece no hover E se o módulo não estiver completo
                  <button 
                    className={`mt-4 w-full py-3 bg-blue-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${mod.progress === 100 ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}
                  >
                    <PlayCircle size={20} /> {mod.progress === 0 ? 'Começar a Estudar' : 'Continuar'}
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
    // --- FIM DA CORREÇÃO ---


    // --- ADICIONADO: Sub-componente: TELA DE QUIZ DO MÓDULO ---
    const ModuleQuizView = ({ module, onBack }) => {
      const quiz = module.quiz;
      const [showResult, setShowResult] = useState(false);

      const getOptionClass = (q, option) => {
        if (!showResult) {
          // Estado normal (selecionado)
          return quizAnswers[q] === option ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-blue-500 hover:bg-blue-50';
        }
        // Estado de resultado (depois de clicar em "Verificar")
        if (option === quiz.questions[q].correctAnswer) {
          // Resposta correta
          return 'border-green-500 bg-green-50 text-green-800 font-medium';
        }
        if (quizAnswers[q] === option && option !== quiz.questions[q].correctAnswer) {
          // Resposta errada que o usuário marcou
          return 'border-red-500 bg-red-50 text-red-800';
        }
        // Opção errada que o usuário não marcou
        return 'border-slate-100 opacity-60';
      };
      
      return (
        <div className="animate-in fade-in duration-300">
           <button onClick={onBack} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 mb-4">
            <ChevronLeft size={16} />
            Voltar para {module.title}
          </button>
          
          <Card>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Quiz: {module.title}</h1>
            <p className="text-slate-600 mb-6">Teste seu conhecimento para concluir o módulo. Você precisa acertar {quiz.minToPass} de {quiz.questions.length} perguntas.</p>
            
            <div className="space-y-8">
              {quiz.questions.map((q, qIndex) => (
                <div key={qIndex}>
                  <h3 className="text-lg font-bold text-slate-800 mb-4">{qIndex + 1}. {q.q}</h3>
                  <div className="space-y-3">
                    {q.options.map((option, oIndex) => (
                      <button
                        key={oIndex}
                        onClick={() => !showResult && handleQuizAnswer(qIndex, option)}
                        disabled={showResult}
                        className={`w-full p-4 text-left rounded-xl border-2 transition-all font-medium text-slate-700 ${getOptionClass(qIndex, option)}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* --- Seção de Resultado --- */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              {showResult ? (
                // --- Resultado (Aprovado ou Reprovado) ---
                <div>
                  {quizResult === 'passed' ? (
                     <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-center">
                        <h3 className="text-xl font-bold text-green-800">Parabéns, você passou!</h3>
                        <p className="text-green-700 mt-1">Módulo concluído com 100%.</p>
                        <button onClick={onBack} className="mt-4 py-2 px-6 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">
                          Voltar ao Módulo
                        </button>
                     </div>
                  ) : (
                     <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-center">
                        <h3 className="text-xl font-bold text-red-800">Quase lá!</h3>
                        <p className="text-red-700 mt-1">Você não atingiu a nota mínima. Revise as aulas e tente novamente.</p>
                        <button 
                          onClick={() => {
                            setShowResult(false);
                            setQuizAnswers({});
                            setQuizResult(null);
                          }} 
                          className="mt-4 py-2 px-6 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
                        >
                          Tentar Novamente
                        </button>
                     </div>
                  )}
                </div>
              ) : (
                // --- Botão de Verificar ---
                <button
                  onClick={() => {
                    handleSubmitQuiz();
                    setShowResult(true);
                  }}
                  disabled={Object.keys(quizAnswers).length < quiz.questions.length} // Desabilita se não respondeu tudo
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Verificar Respostas
                </button>
              )}
            </div>
            
          </Card>
        </div>
      );
    };


    // --- Lógica principal da EducationView ---
    switch (view) {
      case 'lesson':
        return <LessonDetailView module={selectedModule} lesson={selectedLesson} onBack={() => setView('module')} />;
      case 'module':
        return <ModuleDetailView module={selectedModule} onBack={() => setView('list')} onSelectLesson={handleSelectLesson} />;
      case 'quiz':
        return <ModuleQuizView module={selectedModule} onBack={() => setView('module')} />;
      default:
        return <ModuleListView onSelectModule={handleSelectModule} />;
    }
  };
  // --- FIM DA MODIFICAÇÃO ---


  // TransactionFormModal (sem alteração)
  const TransactionFormModal = () => {
    const [formData, setFormData] = useState({ date: '', type: 'COMPRA', asset: '', value: '' });
    const handleSubmit = (e) => {
      e.preventDefault();
      setTransactions([{ id: Date.now(), ...formData, value: Number(formData.value) }, ...transactions]);
      setIsTxModalOpen(false);
    };
    return (
      <Modal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} title="Nova Transação Manual">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
            <input type="date" required className="w-full p-2 border border-slate-300 rounded-lg" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
              <select className="w-full p-2 border border-slate-300 rounded-lg" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                <option>COMPRA</option><option>VENDA</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total (R$)</label>
              <input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" placeholder="0.00" value={formData.value} onChange={e => setFormData({ ...formData, value: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Ativo (Ticker ou Nome)</label>
            <input type="text" required className="w-full p-2 border border-slate-300 rounded-lg" placeholder="Ex: PETR4, CDB..." value={formData.asset} onChange={e => setFormData({ ...formData, asset: e.target.value })} />
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 mt-6">Confirmar Registro</button>
        </form>
      </Modal>
    );
  };

  // DashboardView (sem alteração)
  const DashboardView = () => {
    const dataEvolution = [{ month: 'Jan', value: 40000 }, { month: 'Fev', value: 42000 }, { month: 'Mar', value: 41500 }, { month: 'Abr', value: 45000 }, { month: 'Mai', value: 47000 }, { month: 'Jun', value: 50000 }];
    return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-slate-800">Painel de Controle</h1>
          <span className="text-sm bg-blue-100 text-blue-700 py-1 px-3 rounded-full font-medium">Perfil: {RISK_PROFILES[userProfile]?.label}</span>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <Metric label="Patrimônio Total" value={`R$ ${totalPatrimony.toLocaleString('pt-BR')}`} trend={5.2} icon={Wallet} color="blue" />
          <Metric label="Rentabilidade Mês" value="1.2%" subvalue="R$ +600,00" trend={1.2} icon={TrendingUp} color="green" />
          <Metric label="Proventos (Mês)" value="R$ 150,00" subvalue="Div. Yield: 0.3%" icon={PieChartIcon} color="purple" />
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="min-h-[350px]"><h3 className="text-lg font-bold text-slate-800 mb-4">Evolução</h3><ResponsiveContainer width="100%" height={250}><AreaChart data={dataEvolution}><defs><linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `R$${v / 1000}k`} /><Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} /><Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" /></AreaChart></ResponsiveContainer></Card>
          <Card className="min-h-[350px]"><h3 className="text-lg font-bold text-slate-800 mb-4">Distribuição</h3><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={allocationByType} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">{allocationByType.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}</Pie><Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} /><Legend /></PieChart></ResponsiveContainer></Card>
        </div>
      </div>
    );
  };

  // AnalysisView (sem alteração)
  const AnalysisView = () => {
    // Adicionado "profile || {}" para evitar erro se userProfile for nulo
    const profile = RISK_PROFILES[userProfile] || {};
    const currentAllocation = {};
    allocationByType.forEach(item => { currentAllocation[item.name] = (item.value / totalPatrimony) * 100; });
    const alerts = [];

    // Adicionada verificação para profile.idealAllocation
    if (profile.idealAllocation) {
      if (userProfile === 'conservador' && (currentAllocation['Cripto'] || 0) > 1) {
        alerts.push(EDUCATIONAL_CONTENT.profile_mismatch_crypto);
      }
      if ((currentAllocation['Renda Fixa'] || 0) < (profile.idealAllocation['Renda Fixa'] || 0) - 10) {
        alerts.push(EDUCATIONAL_CONTENT.opportunity_fixed);
      }
    }

    // Adicionada verificação para profile.idealAllocation
    const comparisonData = profile.idealAllocation ? Object.keys(profile.idealAllocation).map(type => ({
      type,
      Atual: currentAllocation[type] || 0,
      Ideal: profile.idealAllocation[type]
    })) : [];

    return (
      <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Diagnóstico</h1>
          {/* Adicionado fallback para profile.label */}
          <p className="text-slate-600">Análise para perfil <strong className="text-blue-600 capitalize">{profile.label || 'Indefinido'}</strong>.</p>
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2"><h3 className="text-xl font-bold text-slate-800 mb-4">Alocação: Atual vs. Ideal</h3>
            {comparisonData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="type" axisLine={false} tickLine={false} />
                  <YAxis unit="%" axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val) => `${val.toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey="Atual" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Ideal" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[350px] flex items-center justify-center text-slate-500">
                Complete o quiz de perfil para ver esta análise.
              </div>
            )}
          </Card>
          <div className="space-y-4"><h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><AlertTriangle className="text-amber-500" size={20} />Alertas & Recomendações</h3>{alerts.length === 0 ? (<Card className="bg-green-50 border-green-100 flex items-center gap-3"><CheckCircle2 className="text-green-500" /><p className="text-green-800 font-medium">Sua carteira está saudável!</p></Card>) : (alerts.map((alert, idx) => (<Card key={idx} className={`border-l-4 ${alert.title.includes('Risco') || alert.title.includes('Alerta') ? 'border-l-amber-500 bg-amber-50/50' : 'border-l-blue-500 bg-blue-50/50'}`}><h4 className="font-bold text-slate-800">{alert.title}</h4><p className="text-sm text-slate-600 mt-1">{alert.content}</p><button onClick={() => setCurrentView('education')} className="text-sm font-semibold text-blue-600 mt-3 flex items-center gap-1 hover:underline">Aprender mais <ArrowUpRight size={14} /></button></Card>)))}</div>
        </div>
      </div>
    );
  };

  // --- VIEW DE TRANSAÇÕES (sem alteração) ---
  const TransactionsView = () => {
    const fileInputRef = useRef(null);

    const handleFileSimulate = () => {
      fileInputRef.current.click();
    };

    const handleFileSelected = (event) => {
      const file = event.target.files[0];

      if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'))) {
        console.log("Arquivo selecionado:", file.name);

        setTimeout(() => {
          setImportData(MOCK_B3_IMPORT_DATA);
          setIsImportPreviewOpen(true);
        }, 600);
      } else if (file) {
        console.warn("Tipo de arquivo inválido. Selecione .xlsx, .xls ou .csv");
      }

      if (event.target) {
        event.target.value = null;
      }
    };


    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelected}
          style={{ display: 'none' }}
          accept=".xlsx, .xls, .csv"
        />

        <B3TutorialModal />
        <ImportPreviewModal />
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-slate-800">Transações</h1>
          <button onClick={() => setIsTxModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors"><PlusCircle size={18} /> Nova Manual</button>
        </div>

        <div className="grid md:grid-cols-5 gap-4">
          <div onClick={handleFileSimulate} className="md:col-span-4 border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group relative">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-sm">
              <FileSpreadsheet size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-700">Importar Planilha da B3</h3>
            <p className="text-slate-500 mt-2">Clique para selecionar seu arquivo <strong>.xlsx</strong>, <strong>.xls</strong> ou <strong>.csv</strong></p>
          </div>
          <div onClick={() => setIsTutorialOpen(true)} className="md:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group">
            <HelpCircle size={32} className="text-slate-400 mb-3 group-hover:text-blue-500 transition-colors" />
            <p className="font-bold text-slate-700 leading-tight">Como obter o arquivo?</p>
            <p className="text-xs text-slate-500 mt-2">Ver tutorial passo-a-passo</p>
          </div>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-700 flex items-center gap-2"><History size={18} className="text-slate-400" /> Histórico Consolidado</h3>
            <span className="text-sm text-slate-500">{transactions.length} registros</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-slate-500 text-sm">
                  <th className="py-4 px-6 font-medium">Data</th>
                  <th className="py-4 px-6 font-medium">Tipo</th>
                  <th className="py-4 px-6 font-medium">Ativo</th>
                  <th className="py-4 px-6 font-medium">Origem</th>
                  <th className="py-4 px-6 font-medium text-right">Valor Total</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 divide-y divide-slate-100">
                {transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 whitespace-nowrap">{tx.date}</td>
                    <td className="py-4 px-6"><span className={`py-1 px-2 rounded text-xs font-bold ${tx.type === 'COMPRA' ? 'bg-green-100 text-green-700' : tx.type === 'VENDA' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{tx.type}</span></td>
                    <td className="py-4 px-6 font-medium">{tx.asset}</td>
                    <td className="py-4 px-6 text-sm text-slate-500">{tx.origin || 'Manual'}</td>
                    <td className="py-4 px-6 text-right font-medium">R$ {tx.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // --- ADICIONADO: Verificação de Autenticação ---
  if (!isAuthenticated) {
    return <LoginView />;
  }
  // --- FIM DA ADIÇÃO ---

  if (currentView === 'onboarding') return <OnboardingView />;

  // --- Renderização Principal (Sidebar + Main) (sem alteração) ---
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <TransactionFormModal />
      <aside className="w-20 lg:w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen shrink-0">
        <div className="p-6 flex items-center gap-2 font-bold text-xl text-blue-600 border-b border-slate-100"><div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">E</div><span className="hidden lg:block">Evolua.</span></div>
        <nav className="flex-1 py-6 flex flex-col gap-1 px-3">
          {[
            { id: 'hub', label: 'Início', icon: Home },
            { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
            { id: 'analysis', label: 'Saúde', icon: HeartPulse },
            { id: 'education', label: 'Aprender', icon: School },
            { id: 'transactions', label: 'Transações', icon: FileText },
            { id: 'simulator', label: 'Simulador', icon: Target },
          ].map(item => (
            <button key={item.id} onClick={() => setCurrentView(item.id)} className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${currentView === item.id ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}>
              <item.icon size={22} /><span className="hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100"><button onClick={handleLogout} className="flex items-center gap-3 p-2 text-slate-400 hover:text-red-500 transition-colors w-full"><LogOut size={20} /><span className="hidden lg:block text-sm font-medium">Sair</span></button></div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="font-semibold text-slate-700 capitalize">{currentView === 'hub' ? 'Hub Inicial' : currentView === 'education' ? 'Área Educacional' : currentView}</h2>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center"><User size={18} /></div>
          </div>
        </header>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          {currentView === 'hub' && <HubView />}
          {currentView === 'dashboard' && <DashboardView />}
          {currentView === 'analysis' && <AnalysisView />}
          {currentView === 'simulator' && <SimulatorView />}
          {currentView === 'education' && <EducationView />}
          {currentView === 'transactions' && <TransactionsView />}
        </div>
      </main>
    </div>
  );
}