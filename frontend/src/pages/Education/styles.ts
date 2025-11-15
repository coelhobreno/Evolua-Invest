import styled from 'styled-components';

export const Container = styled.div`
  min-height: 100vh;
  background: var(--background);
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
`;

export const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: white;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-weight: 600;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const Title = styled.h1`
  font-size: 2rem;
  color: var(--text-primary);
  margin: 0;
`;

export const SearchBar = styled.div`
  background: white;
  border-radius: var(--radius-lg);
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 1px 3px var(--shadow);

  svg {
    color: var(--text-secondary);
  }

  input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 1rem;
    color: var(--text-primary);

    &::placeholder {
      color: var(--text-tertiary);
    }
  }
`;

export const ModulesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

export const ModuleCard = styled.div`
  background: white;
  border-radius: var(--radius-lg);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1rem;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  box-shadow: 0 1px 3px var(--shadow);

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 24px var(--shadow);
    border-color: var(--primary);
  }
`;

export const ModuleIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s;

  ${ModuleCard}:hover & {
    transform: scale(1.1);
  }
`;

export const ModuleTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
`;

export const ModuleDesc = styled.p`
  color: var(--text-secondary);
  margin: 0;
  font-size: 0.875rem;
`;

export const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
`;

export const ModalContent = styled.div`
  background: white;
  border-radius: var(--radius-xl);
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 2px solid var(--border);
  position: sticky;
  top: 0;
  background: white;
  z-index: 10;
`;

export const ModalTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
`;

export const CloseButton = styled.button`
  background: none;
  border: none;
  color: var(--text-secondary);
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  transition: all 0.2s;

  &:hover {
    background: var(--border-light);
    color: var(--text-primary);
  }
`;

export const ContentBody = styled.div`
  padding: 2rem;
  color: var(--text-primary);
  line-height: 1.8;

  h1, h2, h3, h4 {
    margin-top: 1.5rem;
    margin-bottom: 1rem;
    color: var(--text-primary);
  }

  p {
    margin-bottom: 1rem;
  }

  ul, ol {
    margin-left: 1.5rem;
    margin-bottom: 1rem;
  }

  strong {
    font-weight: 600;
    color: var(--primary);
  }
`;

export const QuizContainer = styled.div`
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid var(--border);

  h3 {
    color: var(--primary);
    margin-bottom: 1.5rem;
  }
`;

export const QuizQuestion = styled.div`
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
  font-size: 1.125rem;
`;

export const QuizOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
`;

export const QuizOption = styled.button<{ selected?: boolean }>`
  padding: 1rem;
  background: ${props => props.selected ? '#eff6ff' : 'white'};
  border: 2px solid ${props => props.selected ? 'var(--primary)' : 'var(--border)'};
  border-radius: var(--radius);
  text-align: left;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primary);
    background: #eff6ff;
  }
`;
