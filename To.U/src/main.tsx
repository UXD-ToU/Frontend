import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import { FeedbackProvider } from './components/Feedback';
import { App } from './App';
import { GlobalStyle } from './styles';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <GlobalStyle />
      <FeedbackProvider><App /></FeedbackProvider>
    </BrowserRouter>
  </StrictMode>,
);
