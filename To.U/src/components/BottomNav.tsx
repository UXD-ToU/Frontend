import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { figma } from '../assets/figma';
import Asset from './Asset';

const items = [
  { to: '/', label: '홈', icon: figma.navHome },
  { to: '/wishlist', label: '위시리스트', icon: figma.navWishlist },
  { to: '/friends', label: '친구', icon: figma.navFriends },
  { to: '/community', label: '커뮤니티', icon: figma.navCommunity },
];

const Dock = styled.div`
  position: fixed;
  bottom: 0;
  left: 50%;
  z-index: 10;
  transform: translateX(-50%);
  width: 100%;
  max-width: ${({ theme }) => theme.layout.maxWidth};
  height: 157px;
  padding: 71px ${({ theme }) => theme.layout.gutter} 0;
  background: linear-gradient(180deg, rgba(38, 38, 38, 0), rgba(38, 38, 38, 0.03));
  backdrop-filter: blur(2px);
  -webkit-mask-image: linear-gradient(180deg, transparent, #000 45%);
  mask-image: linear-gradient(180deg, transparent, #000 45%);
  pointer-events: none;
`;

const Bar = styled.nav`
  position: fixed;
  bottom: max(30px, env(safe-area-inset-bottom));
  left: 50%;
  z-index: 11;
  transform: translateX(-50%);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  column-gap: 8px;
  width: calc(100% - 64px);
  max-width: 366px;
  height: 56px;
  padding: 4px 7px 4px 6px;
  border-radius: 28px;
  background: ${({ theme }) => theme.color.white};
  box-shadow: 0 0 4px 3px rgba(0, 0, 0, 0.05);
`;

const Item = styled(NavLink)`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 4px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;

  & > * {
    position: relative;
    opacity: 0.5;
  }

  &.active > * {
    opacity: 1;
  }

  &.active::before {
    content: '';
    position: absolute;
    inset: 2px 1.5px;
    border-radius: 30px;
    background: ${({ theme }) => theme.color.gray200};
  }

  & > span:last-child {
    margin-top: 2px;
    white-space: nowrap;
  }
`;

export default function BottomNav() {
  const { pathname } = useLocation();
  // 최근 토너먼트는 홈 탭 하위 화면
  const homeSection = pathname === '/' || pathname.startsWith('/tournaments');

  return (
    <>
      <Dock aria-hidden />
      <Bar aria-label="하단 메뉴">
        {items.map((item) => (
          <Item key={item.to} to={item.to} end className={item.to === '/' && homeSection ? 'active' : undefined}>
            <Asset src={item.icon} width={22} height={22} />
            <span>{item.label}</span>
          </Item>
        ))}
      </Bar>
    </>
  );
}
