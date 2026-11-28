import type { ReactNode } from 'react';
import styled from 'styled-components';

/** 모바일 화면 폭을 고정하는 앱 컨테이너 (디자인 기준 393 x 852) */
const Frame = styled.div`
  position: relative;
  max-width: ${({ theme }) => theme.layout.maxWidth};
  min-height: 100dvh;
  margin: 0 auto;
  overflow-x: hidden;
  background: linear-gradient(180deg, #ffffff 72.5%, #fcfcfc 100%);
`;

export default function AppFrame({ children }: { children: ReactNode }) {
  return <Frame>{children}</Frame>;
}
