import styled from 'styled-components';

export const Container = styled.div`
  min-height: 100vh;
  background: var(--background);
  padding: 2rem;
`;

export const Header = styled.header`
  max-width: 1200px;
  margin: 0 auto 3rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const Title = styled.h1`
  font-size: 2.5rem;
  color: var(--text-primary);
  font-weight: 700;
  margin: 0 0 0.5rem 0;
`;

export const Subtitle = styled.p`
  color: var(--text-secondary);
  font-size: 1.125rem;
  margin: 0;
`;

export const LogoutBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--danger);
  color: white;
  border: none;
  border-radius: var(--radius);
  font-weight: 600;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
  }
`;

export const Grid = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

export const HubCard = styled.div`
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

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 24px var(--shadow);
    border-color: var(--primary);
  }
`;

export const Icon = styled.div<{ color: string }>`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: ${props => props.color}15;
  color: ${props => props.color};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s;

  ${HubCard}:hover & {
    transform: scale(1.1);
  }
`;

export const CardTitle = styled.h2`
  font-size: 1.5rem;
  color: var(--text-primary);
  font-weight: 700;
  margin: 0;
`;

export const CardDesc = styled.p`
  color: var(--text-secondary);
  margin: 0;
`;
