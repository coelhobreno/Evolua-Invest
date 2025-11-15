import React from 'react';
import styled from 'styled-components';

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const StyledCard = styled.div`
  background: white;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: 0 1px 3px 0 var(--shadow);
  transition: all 0.3s;
  cursor: ${props => props.onClick ? 'pointer' : 'default'};

  &:hover {
    ${props => props.onClick && `
      transform: translateY(-4px);
      box-shadow: 0 4px 12px var(--shadow);
    `}
  }
`;

export const Card: React.FC<CardProps> = ({ children, onClick, className }) => {
  return (
    <StyledCard onClick={onClick} className={className}>
      {children}
    </StyledCard>
  );
};
