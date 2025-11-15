import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { educacaoAPI } from '../../services/api';
import {
  Container,
  Header,
  Title,
  BackButton,
  SearchBar,
  ModulesGrid,
  ModuleCard,
  ModuleIcon,
  ModuleTitle,
  ModuleDesc,
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  CloseButton,
  ContentBody,
  QuizContainer,
  QuizQuestion,
  QuizOptions,
  QuizOption
} from './styles';
import { ArrowLeft, BookOpen, Search, X } from 'lucide-react';
import Button from '../../components/Button';

const Education: React.FC = () => {
  const navigate = useNavigate();
  const [conteudos, setConteudos] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    loadConteudos();
  }, []);

  const loadConteudos = async () => {
    try {
      const response = await educacaoAPI.listarConteudos();
      setConteudos(response.data.data || []);
    } catch (error) {
      console.error('Erro ao carregar conteúdos:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadConteudos();
      return;
    }
    try {
      const response = await educacaoAPI.buscar(searchTerm);
      setConteudos(response.data.data || []);
    } catch (error) {
      console.error('Erro ao buscar:', error);
    }
  };

  const handleOpenContent = async (id: number) => {
    try {
      const response = await educacaoAPI.getConteudo(id);
      setSelectedContent(response.data.data);
      setShowModal(true);
      setQuizAnswers({});
    } catch (error) {
      alert('Erro ao carregar conteúdo');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedContent(null);
    setQuizAnswers({});
  };

  const handleQuizAnswer = (questionIndex: number, optionIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [questionIndex]: optionIndex });
  };

  const calculateQuizScore = () => {
    if (!selectedContent?.quiz) return 0;
    let correct = 0;
    selectedContent.quiz.forEach((q: any, index: number) => {
      if (quizAnswers[index] === q.respostaCorreta) {
        correct++;
      }
    });
    return (correct / selectedContent.quiz.length) * 100;
  };

  const filteredConteudos = searchTerm
    ? conteudos
    : conteudos;

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/hub')}>
          <ArrowLeft size={20} />
          Voltar
        </BackButton>
        <Title>Educação Financeira</Title>
      </Header>

      <SearchBar>
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar conteúdos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button onClick={handleSearch}>Buscar</Button>
      </SearchBar>

      <ModulesGrid>
        {filteredConteudos.map((conteudo) => (
          <ModuleCard key={conteudo.id} onClick={() => handleOpenContent(conteudo.id)}>
            <ModuleIcon>
              <BookOpen size={32} />
            </ModuleIcon>
            <ModuleTitle>{conteudo.titulo}</ModuleTitle>
            <ModuleDesc>{conteudo.descricao || 'Clique para ver o conteúdo'}</ModuleDesc>
          </ModuleCard>
        ))}
      </ModulesGrid>

      {showModal && selectedContent && (
        <Modal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>{selectedContent.titulo}</ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <X size={24} />
              </CloseButton>
            </ModalHeader>

            <ContentBody>
              <div dangerouslySetInnerHTML={{ __html: selectedContent.conteudo }} />

              {selectedContent.quiz && selectedContent.quiz.length > 0 && (
                <QuizContainer>
                  <h3>Quiz - Teste seus conhecimentos!</h3>
                  {selectedContent.quiz.map((question: any, qIndex: number) => (
                    <div key={qIndex}>
                      <QuizQuestion>{qIndex + 1}. {question.pergunta}</QuizQuestion>
                      <QuizOptions>
                        {question.opcoes.map((option: string, oIndex: number) => (
                          <QuizOption
                            key={oIndex}
                            selected={quizAnswers[qIndex] === oIndex}
                            onClick={() => handleQuizAnswer(qIndex, oIndex)}
                          >
                            {option}
                          </QuizOption>
                        ))}
                      </QuizOptions>
                    </div>
                  ))}
                  {Object.keys(quizAnswers).length === selectedContent.quiz.length && (
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#eff6ff', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      <strong>Sua pontuação: {calculateQuizScore().toFixed(0)}%</strong>
                    </div>
                  )}
                </QuizContainer>
              )}
            </ContentBody>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default Education;
