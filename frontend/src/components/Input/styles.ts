import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  width: 100%;
`;

export const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
`;

interface InputFieldProps {
  hasError?: boolean;
}

export const InputField = styled.input<InputFieldProps>`
  width: 100%;
  padding: 0.75rem 1rem;
  
  font-size: 1rem;
  color: var(--text-primary);
  
  background-color: var(--background-secondary);
  border: 2px solid ${props => props.hasError ? 'var(--error)' : 'var(--border)'};
  border-radius: var(--radius-md);
  
  transition: all var(--transition-fast);
  
  &::placeholder {
    color: var(--text-tertiary);
  }
  
  &:focus {
    border-color: ${props => props.hasError ? 'var(--error)' : 'var(--primary)'};
    box-shadow: 0 0 0 3px ${props => props.hasError ? 'var(--error-bg)' : 'rgba(30, 64, 175, 0.1)'};
  }
  
  &:disabled {
    background-color: var(--background-tertiary);
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const ErrorMessage = styled.span`
  font-size: 0.875rem;
  color: var(--error);
  margin-top: var(--spacing-xs);
`;

export const HelperText = styled.span`
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-top: var(--spacing-xs);
`;
