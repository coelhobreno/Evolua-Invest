import styled from 'styled-components';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Container = styled.button<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  
  font-weight: 600;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  
  cursor: pointer;
  white-space: nowrap;
  
  /* Tamanhos */
  ${props => {
    switch (props.size) {
      case 'sm':
        return `
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
        `;
      case 'lg':
        return `
          padding: 0.875rem 2rem;
          font-size: 1.125rem;
        `;
      default: // md
        return `
          padding: 0.75rem 1.5rem;
          font-size: 1rem;
        `;
    }
  }}
  
  /* Variantes */
  ${props => {
    switch (props.variant) {
      case 'secondary':
        return `
          background-color: var(--secondary);
          color: var(--text-white);
          
          &:hover:not(:disabled) {
            background-color: var(--secondary-dark);
          }
        `;
      case 'outline':
        return `
          background-color: transparent;
          color: var(--primary);
          border: 2px solid var(--primary);
          
          &:hover:not(:disabled) {
            background-color: var(--primary);
            color: var(--text-white);
          }
        `;
      case 'ghost':
        return `
          background-color: transparent;
          color: var(--primary);
          
          &:hover:not(:disabled) {
            background-color: var(--background-tertiary);
          }
        `;
      case 'danger':
        return `
          background-color: var(--danger);
          color: white;
          border: none;
          
          &:hover:not(:disabled) {
            background-color: #dc2626;
          }
        `;
      case 'success':
        return `
          background-color: var(--success);
          color: white;
          border: none;
          
          &:hover:not(:disabled) {
            background-color: #059669;
          }
        `;
      default: // primary
        return `
          background-color: var(--primary);
          color: var(--text-white);
          
          &:hover:not(:disabled) {
            background-color: var(--primary-dark);
          }
        `;
    }
  }}
  
  /* Full Width */
  ${props => props.fullWidth && `
    width: 100%;
  `}
  
  /* Estado Desabilitado */
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  /* Estado de Foco */
  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
  
  /* Estado Ativo */
  &:active:not(:disabled) {
    transform: scale(0.98);
  }
`;
