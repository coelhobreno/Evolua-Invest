import React from 'react';
import { Container } from './styles';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  ...rest 
}) => {
  return (
    <Container 
      variant={variant} 
      size={size} 
      fullWidth={fullWidth}
      {...rest}
    >
      {children}
    </Container>
  );
};

export default Button;
