import styled from 'styled-components';

export const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

export const Card = styled.div`
  background: white;
  border-radius: var(--radius-xl);
  padding: 3rem;
  max-width: 700px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

export const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  margin: 0 0 2rem 0;
`;

export const Progress = styled.div`
  width: 100%;
  height: 8px;
  background: var(--border-light);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 1rem;
`;

export const ProgressBar = styled.div<{ width: number }>`
  height: 100%;
  width: ${props => props.width}%;
  background: var(--primary);
  transition: width 0.3s;
`;

export const Question = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 1.5rem 0;
`;

export const Options = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Option = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  background: white;
  border: 2px solid var(--border);
  border-radius: var(--radius-lg);
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-primary);
  text-align: left;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primary);
    background: #eff6ff;
    transform: translateX(4px);
  }

  svg {
    opacity: 0;
    transition: opacity 0.2s;
  }

  &:hover svg {
    opacity: 1;
  }
`;
