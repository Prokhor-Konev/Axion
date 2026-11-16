import './styles/_index.scss';

import { createRoot } from 'react-dom/client';

import { ThemeProvider } from '@themes';

import { AppRouter } from './router/index.tsx';


createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <AppRouter />
  </ThemeProvider>
)
