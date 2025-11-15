import styled from 'styled-components';

interface CardProps {
  clickable?: boolean;
  variant?: 'default' | 'outlined' | 'elevated';
}

export const Container = styled.div<CardProps>`
  background-color: var(--background-secondary);
  border-radius: var(--radius-lg);
  padding: var(--spacing-xl);
  transition: all var(--transition-normal);
  
  ${props => {
    switch (props.variant) {
      case 'outlined':
        return `
          border: 1px solid var(--border);
          box-shadow: none;
        `;
      case 'elevated':
        return `
          box-shadow: var(--shadow-lg);
          border: none;
        `;
      default:
        return `
          box-shadow: var(--shadow-md);
          border: 1px solid var(--border-light);
        `;
    }
  }}
  
  ${props => props.clickable && `
    cursor: pointer;
    
    &:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
    }
    
    &:active {
      transform: translateY(-2px);
    }
  `}
`;

export const CardHeader = styled.div`
  margin-bottom: var(--spacing-lg);
  
  h2, h3, h4 {
    color: var(--text-primary);
    margin: 0;
  }
  
  p {
    color: var(--text-secondary);
    margin-top: var(--spacing-xs);
  }
`;

export const CardContent = styled.div`
  color: var(--text-primary);
`;

export const CardFooter = styled.div`
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border);
  
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
`;
