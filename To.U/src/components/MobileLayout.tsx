import { useRef, type ReactNode } from 'react';
import styled from 'styled-components';
import { NavBar } from './NavBar';
import { useKeyboardViewport } from './useKeyboardViewport';

const Frame = styled.div<{ $background?: string }>`
  width: 100%;
  max-width: var(--mobile-width);
  min-height: calc(100dvh + var(--keyboard-scroll-space, 0px));
  padding-bottom: var(--keyboard-scroll-space, 0px);
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  background: ${({ $background }) => $background ?? "linear-gradient(180deg, #fff 72%, #f8f8f8)"};
`;

const Content = styled.main<{ $showNav: boolean }>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: max(68px, env(safe-area-inset-top)) var(--page-inset)
    ${({ $showNav }) => $showNav ? 'calc(var(--nav-offset) + 76px)' : 'max(24px, env(safe-area-inset-bottom))'};
`;

export function MobileLayout({ children, showNav = false, background }: { children: ReactNode; showNav?: boolean; background?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  useKeyboardViewport(frame);

  return (
    <Frame ref={frame} $background={background}>
      <Content $showNav={showNav}>{children}</Content>
      {showNav && <NavBar />}
    </Frame>
  );
}
