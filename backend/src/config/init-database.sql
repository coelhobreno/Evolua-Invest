-- Script de inicialização do banco de dados Evolua Invest
-- Execute este script após criar o banco de dados

-- Tabela de Usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    perfil_risco VARCHAR(50), -- 'conservador', 'moderado', 'arrojado'
    questionario_respostas JSONB, -- Respostas do questionário de perfil
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Transações
CREATE TABLE IF NOT EXISTS transacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    ticker VARCHAR(20) NOT NULL,
    tipo VARCHAR(20) NOT NULL, -- 'compra', 'venda'
    quantidade DECIMAL(18, 8) NOT NULL,
    preco_unitario DECIMAL(18, 2) NOT NULL,
    data_transacao DATE NOT NULL,
    corretora VARCHAR(100),
    taxa DECIMAL(18, 2) DEFAULT 0,
    observacoes TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Ativos (Carteira Atual)
CREATE TABLE IF NOT EXISTS ativos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    ticker VARCHAR(20) NOT NULL,
    quantidade DECIMAL(18, 8) NOT NULL,
    preco_medio DECIMAL(18, 2) NOT NULL,
    tipo_ativo VARCHAR(50) NOT NULL, -- 'acao', 'fii', 'renda_fixa', 'cripto', etc
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(usuario_id, ticker)
);

-- Tabela de Alertas
CREATE TABLE IF NOT EXISTS alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo VARCHAR(100) NOT NULL, -- 'diversificacao', 'risco', 'oportunidade'
    mensagem TEXT NOT NULL,
    severidade VARCHAR(20) NOT NULL, -- 'info', 'warning', 'critical'
    lido BOOLEAN DEFAULT FALSE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Conteúdos Educativos
CREATE TABLE IF NOT EXISTS conteudos_educativos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT NOT NULL,
    conteudo TEXT NOT NULL,
    categoria VARCHAR(100) NOT NULL, -- 'diversificacao', 'perfil_risco', 'tipos_ativos', etc
    nivel VARCHAR(50) NOT NULL, -- 'iniciante', 'intermediario', 'avancado'
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Simulações
CREATE TABLE IF NOT EXISTS simulacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL, -- 'meta_futura', 'backtesting'
    parametros JSONB NOT NULL,
    resultado JSONB,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_transacoes_usuario ON transacoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_transacoes_data ON transacoes(data_transacao);
CREATE INDEX IF NOT EXISTS idx_ativos_usuario ON ativos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_alertas_usuario ON alertas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_alertas_lido ON alertas(lido);
CREATE INDEX IF NOT EXISTS idx_simulacoes_usuario ON simulacoes(usuario_id);

-- Função para atualizar data_atualizacao automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar data_atualizacao
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ativos_updated_at BEFORE UPDATE ON ativos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Inserir alguns conteúdos educativos iniciais
INSERT INTO conteudos_educativos (titulo, descricao, conteudo, categoria, nivel) VALUES
(
    'O que é Perfil de Risco?',
    'Entenda como identificar seu perfil de investidor',
    'O perfil de risco é uma classificação que indica sua tolerância a perdas e volatilidade nos investimentos. Existem três perfis principais: Conservador (prioriza segurança), Moderado (equilibra risco e retorno) e Arrojado (aceita maior risco por maior retorno potencial).',
    'perfil_risco',
    'iniciante'
),
(
    'Importância da Diversificação',
    'Por que não colocar todos os ovos na mesma cesta',
    'Diversificar significa distribuir seus investimentos entre diferentes tipos de ativos e setores. Isso reduz o risco de perdas significativas, pois quando um ativo cai, outros podem subir ou se manter estáveis.',
    'diversificacao',
    'iniciante'
),
(
    'Tipos de Ativos: Ações',
    'Entenda o que são ações e como funcionam',
    'Ações representam pequenas partes de uma empresa. Ao comprar ações, você se torna sócio e pode lucrar com a valorização das ações ou com dividendos. São ativos de renda variável com maior potencial de retorno, mas também maior risco.',
    'tipos_ativos',
    'iniciante'
);
