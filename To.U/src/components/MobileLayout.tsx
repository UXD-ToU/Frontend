import type { ReactNode } from 'react';
import styled from 'styled-components';
import { NavBar } from './NavBar';

const Frame = styled.div`
  width: 100%;
  max-width: var(--mobile-width);
  min-height: 100dvh;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #fff 72%, #f8f8f8);
`;

const Content = styled.main<{ $showNav: boolean }>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: max(68px, env(safe-area-inset-top)) var(--page-inset)
    ${({ $showNav }) => $showNav ? 'calc(var(--nav-offset) + 76px)' : 'max(24px, env(safe-area-inset-bottom))'};
`;

export function MobileLayout({ children, showNav = false }: { children: ReactNode; showNav?: boolean }) {
  return (
    <Frame>
      <Content $showNav={showNav}>{children}</Content>
      {showNav && <NavBar />}
    </Frame>
  );
}
