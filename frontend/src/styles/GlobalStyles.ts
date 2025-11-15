import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  * {
    padding: 0;
    margin: 0;
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
    width: 100%;
  }

  *, button, input, select, textarea {
    border: 0;
    outline: 0;
    font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  ul {
    list-style: none;
  }

  button {
    cursor: pointer;
    background: none;
  }

  /* Variáveis CSS Globais */
  :root {
    /* Cores Principais */
    --primary: #1E40AF;
    --primary-dark: #1E3A8A;
    --primary-light: #3B82F6;
    
    --secondary: #10B981;
    --secondary-dark: #059669;
    --secondary-light: #34D399;
    
    --tertiary: #F59E0B;
    --tertiary-dark: #D97706;
    --tertiary-light: #FBBF24;

    /* Cores de Fundo */
    --background: #F9FAFB;
    --background-secondary: #FFFFFF;
    --background-tertiary: #F3F4F6;
    
    /* Cores de Texto */
    --text-primary: #111827;
    --text-secondary: #6B7280;
    --text-tertiary: #9CA3AF;
    --text-white: #FFFFFF;

    /* Cores de Borda */
    --border: #E5E7EB;
    --border-dark: #D1D5DB;
    --border-light: #F3F4F6;

    /* Cores de Status */
    --success: #10B981;
    --success-bg: #D1FAE5;
    --success-border: #A7F3D0;

    --error: #EF4444;
    --error-bg: #FEE2E2;
    --error-border: #FECACA;

    --warning: #F59E0B;
    --warning-bg: #FEF3C7;
    --warning-border: #FDE68A;

    --info: #3B82F6;
    --info-bg: #DBEAFE;
    --info-border: #BFDBFE;

    /* Sombras */
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);

    /* Raios de Borda */
    --radius-sm: 0.375rem;
    --radius-md: 0.5rem;
    --radius-lg: 0.75rem;
    --radius-xl: 1rem;
    --radius-full: 9999px;

    /* Espaçamentos */
    --spacing-xs: 0.25rem;
    --spacing-sm: 0.5rem;
    --spacing-md: 1rem;
    --spacing-lg: 1.5rem;
    --spacing-xl: 2rem;
    --spacing-2xl: 3rem;

    /* Transições */
    --transition-fast: 150ms ease-in-out;
    --transition-normal: 300ms ease-in-out;
    --transition-slow: 500ms ease-in-out;
  }

  /* Scrollbar personalizada */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--background-tertiary);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: var(--radius-full);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--text-tertiary);
  }

  /* Estilos de seleção de texto */
  ::selection {
    background-color: var(--primary-light);
    color: var(--text-white);
  }
`;
