import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { asset } from '../styles';

const Bottom = styled.div`
  position: fixed;
  z-index: 1;
  inset: auto 0 0;
  width: min(100%, var(--mobile-width));
  margin-inline: auto;
  padding: 26px var(--page-inset) var(--nav-offset);
  pointer-events: none;

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: auto 0 0;
    height: 157px;
    background: linear-gradient(transparent, rgb(38 38 38 / 3%));
    backdrop-filter: blur(1px);
    -webkit-mask-image: linear-gradient(to bottom, transparent, #000 85%);
    mask-image: linear-gradient(to bottom, transparent, #000 85%);
  }
`;

const Nav = styled.nav`
  height: 56px;
  padding: 6px 7px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  background: white;
  border-radius: 28px;
  box-shadow: 0 0 4px 3px rgb(0 0 0 / 5%);
  pointer-events: auto;
`;

const Tab = styled(Link)<{ $selected: boolean }>`
  border-radius: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  color: ${({ $selected }) => $selected ? 'var(--ink)' : '#757575'};
  background: ${({ $selected }) => $selected ? 'var(--gray)' : 'transparent'};
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -.03em;
  white-space: nowrap;

  span { display: grid; place-items: center; width: 22px; height: 22px; }
  img[data-solid] { opacity: ${({ $selected }) => $selected ? 1 : .5}; }
`;

const tabs = [
  { to: '/', icon: 'home', label: '홈' },
  { to: '/wishlist', icon: 'wishlist', label: '위시리스트' },
  { to: '/friends', icon: 'friends', label: '친구' },
  { to: '/community', icon: 'community', label: '커뮤니티' },
];

const activeIcons: Record<string, string> = {
  wishlist: 'wishlist/nav-wishlist-active.svg',
  friends: 'nav-friends-active.svg',
};

export function NavBar() {
  const { pathname } = useLocation();
  const selected = ['/tournaments', '/profile'].includes(pathname) ? '/'
    : pathname.startsWith('/wishlist/') ? '/wishlist'
    : pathname.startsWith('/community/') ? '/community' : pathname;

  return (
    <Bottom>
      <Nav aria-label="하단 내비게이션">
        {tabs.map(({ to, icon, label }) => (
          <Tab key={to} to={to} $selected={selected === to} aria-current={selected === to ? 'page' : undefined}>
            <span><img src={asset(selected === to && activeIcons[icon] ? activeIcons[icon] : `nav-${icon}.svg`)} alt="" data-solid={icon === 'home' || icon === 'community' ? true : undefined} /></span>
            {label}
          </Tab>
        ))}
      </Nav>
    </Bottom>
  );
}
