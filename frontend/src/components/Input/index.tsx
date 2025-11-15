import React from 'react';
import { Container, Label, InputField, ErrorMessage, HelperText } from './styles';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  helperText,
  id,
  ...rest 
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <Container>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <InputField 
        id={inputId}
        hasError={!!error}
        {...rest} 
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!error && helperText && <HelperText>{helperText}</HelperText>}
    </Container>
  );
};

export default Input;
