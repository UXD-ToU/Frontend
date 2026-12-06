import type { CSSProperties } from 'react';
import styled, { keyframes } from 'styled-components';

const fade = keyframes`
  0% { opacity: 1; }
  100% { opacity: .18; }
`;

const Layer = styled.div<{ $overlay: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0;
  background: transparent;
  position: ${({ $overlay }) => $overlay ? 'fixed' : 'relative'};
  ${({ $overlay }) => $overlay ? 'inset: 0; z-index: 100; max-width: var(--mobile-width); margin-inline: auto; touch-action: none;' : 'flex: 1; min-height: 55dvh;'}
  padding: 16px;
  color: var(--ink);
  pointer-events: ${({ $overlay }) => $overlay ? 'auto' : 'none'};
  h2 { margin: 42px 0 4px; font-size: 24px; line-height: 1.3; letter-spacing: -.03em; font-weight: 600; }
  p { margin: 0; font-size: 16px; color: #757575; font-weight: 500; letter-spacing: -.03em; }
`;

const Spinner = styled.div`
  width: 103px;
  height: 103px;
  position: relative;
  flex: none;
  color: #ff7a9e;
  > span {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: center;
    padding-top: 8px;
  }
  > span::before {
    content: '';
    width: 5px;
    height: 15px;
    border-radius: 999px;
    background: currentColor;
    animation: ${fade} 1.05s linear infinite;
    animation-delay: var(--delay);
  }
  @media (prefers-reduced-motion: reduce) {
    > span::before { animation: none; opacity: var(--still); }
  }
`;

export function CommunityLoading({ message, overlay = false }: { message: string; overlay?: boolean }) {
  return <Layer $overlay={overlay} role="status" aria-live="polite" aria-atomic="true">
    <Spinner aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => <span key={i} style={{
        transform: 'rotate(' + i * 22.5 + 'deg)',
        '--delay': (-1.05 + i * 1.05 / 16) + 's',
        '--still': 0.18 + 0.82 * i / 15,
      } as CSSProperties} />)}
    </Spinner>
    <h2>{message}</h2>
    <p>조금만 기다려주세요</p>
  </Layer>;
}
