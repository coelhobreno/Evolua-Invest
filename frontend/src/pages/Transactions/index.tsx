import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { transacoesAPI, uploadAPI } from '../../services/api';
import { Container, Header, Title, BackButton, Form, InputGroup, Label, Input, Select, ButtonGroup, TransactionsList, TransactionItem } from './styles';
import { ArrowLeft, Upload } from 'lucide-react';
import Button from '../../components/Button';

const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [ticker, setTicker] = useState('');
  const [tipo, setTipo] = useState('compra');
  const [quantidade, setQuantidade] = useState('');
  const [preco, setPreco] = useState('');
  const [data, setData] = useState('');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const response = await transacoesAPI.listar();
      setTransactions(response.data.data || []);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await transacoesAPI.registrar({
        ticker,
        tipo,
        quantidade: parseFloat(quantidade),
        preco: parseFloat(preco),
        data,
        tipo_ativo: 'acao'
      });
      alert('Transação registrada!');
      loadTransactions();
      setTicker('');
      setQuantidade('');
      setPreco('');
      setData('');
    } catch (error) {
      alert('Erro ao registrar transação');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadAPI.uploadArquivo(file);
      alert('Arquivo importado com sucesso!');
      loadTransactions();
    } catch (error) {
      alert('Erro ao importar arquivo');
    }
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/hub')}>
          <ArrowLeft size={20} />
          Voltar
        </BackButton>
        <Title>Transações</Title>
      </Header>

      <Form onSubmit={handleSubmit}>
        <InputGroup>
          <Label>Ticker</Label>
          <Input value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="PETR4" required />
        </InputGroup>
        <InputGroup>
          <Label>Tipo</Label>
          <Select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="compra">Compra</option>
            <option value="venda">Venda</option>
          </Select>
        </InputGroup>
        <InputGroup>
          <Label>Quantidade</Label>
          <Input type="number" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} required />
        </InputGroup>
        <InputGroup>
          <Label>Preço</Label>
          <Input type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} required />
        </InputGroup>
        <InputGroup>
          <Label>Data</Label>
          <Input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        </InputGroup>
        <ButtonGroup>
          <Button type="submit">Registrar</Button>
          <Button variant="secondary" type="button" onClick={() => document.getElementById('file-upload')?.click()}>
            <Upload size={18} />
            Importar CSV/PDF
          </Button>
          <input id="file-upload" type="file" accept=".csv,.pdf" style={{ display: 'none' }} onChange={handleFileUpload} />
        </ButtonGroup>
      </Form>

      <TransactionsList>
        <h3>Últimas Transações</h3>
        {transactions.map((tx: any) => (
          <TransactionItem key={tx.id}>
            <div>
              <strong>{tx.ticker}</strong> - {tx.tipo}
            </div>
            <div>{tx.quantidade} x R$ {tx.preco}</div>
            <div>{new Date(tx.data).toLocaleDateString('pt-BR')}</div>
          </TransactionItem>
        ))}
      </TransactionsList>
    </Container>
  );
};

export default Transactions;
