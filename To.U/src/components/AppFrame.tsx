import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components';
import BottomNav from './BottomNav';

const Frame = styled.div`
  position: relative;
  width: 100%;
  max-width: 393px;
  height: 100vh;
  height: 100dvh;
  margin: 0 auto;
  overflow: hidden;
  background: linear-gradient(180deg,#fff 72.5%,#f8f8f8);
  display: flex;
  flex-direction: column;
`;
const Scroll = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior-y: contain;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;
export default function AppFrame({children}: {children: ReactNode}) {
  const {pathname} = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo(0, 0); }, [pathname]);
  const tabs = ['/', '/tournaments', '/wishlist', '/friends', '/community'];
  return <Frame><Scroll ref={scrollRef}>{children}</Scroll>{tabs.includes(pathname) && <BottomNav/>}</Frame>;
}
