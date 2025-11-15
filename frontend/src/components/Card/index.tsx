import React from 'react';
import { Container, CardHeader, CardContent, CardFooter } from './styles';

interface CardProps {
  children: React.ReactNode;
  clickable?: boolean;
  variant?: 'default' | 'outlined' | 'elevated';
  onClick?: () => void;
  className?: string;
}

interface CardSubComponents {
  Header: typeof CardHeader;
  Content: typeof CardContent;
  Footer: typeof CardFooter;
}

const Card: React.FC<CardProps> & CardSubComponents = ({ 
  children, 
  clickable = false,
  variant = 'default',
  onClick,
  className
}) => {
  return (
    <Container 
      clickable={clickable} 
      variant={variant}
      onClick={onClick}
      className={className}
    >
      {children}
    </Container>
  );
};

Card.Header = CardHeader;
Card.Content = CardContent;
Card.Footer = CardFooter;

export default Card;
