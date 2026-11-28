import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #f5f5f5;
    color: ${({ theme }) => theme.color.brown900};
    font-family: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, sans-serif;
    letter-spacing: -0.03em;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }

  button, input, textarea {
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
    border: 0;
    background: none;
  }

  button { cursor: pointer; }
  a { color: inherit; text-decoration: none; }
  ul { list-style: none; }
  img { display: block; }

  input::placeholder, textarea::placeholder { color: ${({ theme }) => theme.color.gray400}; }
`;
