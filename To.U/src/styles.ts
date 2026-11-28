import styled, { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  :root {
    font-family: 'Pretendard Variable', sans-serif;
    color: #262626;
    background: #f3f3f3;
    --ink: #262626;
    --muted: #aaa;
    --gray: #eee;
    --line: #d4d4d4;
    --pink: #ffd9e1;
    --accent: #ff7a9e;
    --radius: 12px;
    --page-inset: clamp(20px, 8.143vw, 32px);
    --mobile-width: 430px;
    --nav-offset: max(30px, env(safe-area-inset-bottom));
  }

  *, *::before, *::after { box-sizing: border-box; }
  body, h1, h2, h3, p, ul { margin: 0; }
  ul { padding: 0; list-style: none; }
  button, input, textarea { font: inherit; color: inherit; }
  button { border: 0; padding: 0; background: none; cursor: pointer; }
  button:disabled { cursor: default; }
  a { color: inherit; text-decoration: none; }
  img { display: block; }
  :focus-visible { outline: 2px solid #ad365d; outline-offset: 3px; }
`;

export const PrimaryButton = styled.button`
  width: 100%;
  min-height: 55px;
  padding: 12px;
  border-radius: var(--radius);
  background: var(--pink);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -.03em;

  &:disabled { opacity: .65; }
`;

export const FieldLine = styled.input`
  width: 100%;
  min-width: 0;
  height: 40px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  padding: 9px 0 3px;

  &::placeholder { color: var(--muted); opacity: 1; }
  &:focus { border-color: var(--accent); outline: none; }
`;

export const ErrorText = styled.p`
  margin-top: 8px;
  color: #aa294e;
  font-size: 14px;
`;

export const asset = (name: string) => `/figma/${name}`;
