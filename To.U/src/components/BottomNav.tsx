import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { figma } from '../assets/figma';
import Asset from './Asset';
const items = [{to:'/',label:'홈',icon:figma.navHome},{to:'/wishlist',label:'위시리스트',icon:figma.navWishlist},{to:'/friends',label:'친구',icon:figma.navFriends},{to:'/community',label:'커뮤니티',icon:figma.navCommunity}];
const Dock = styled.div`
  position:absolute; bottom:0; left:0; right:0; z-index:20;
  padding: 0 32px max(30px, env(safe-area-inset-bottom));
  pointer-events:none;
  &::before {content:''; position:absolute; inset:auto 0 0; height:157px; background:linear-gradient(transparent,rgba(245,245,245,.88)); pointer-events:none;}
`;
const Bar = styled.nav`
  position:relative; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px;
  height:56px; padding:6px; border-radius:28px; background:white;
  box-shadow:0 0 4px 3px rgba(0,0,0,.05); pointer-events:auto;
`;
const Item = styled(NavLink)<{$selected:boolean}>`
  min-width:0; display:flex; align-items:center; justify-content:center; flex-direction:column;
  gap:2px; border-radius:30px; font-size:11px; line-height:15px; font-weight:500; white-space:nowrap;
  background:${p=>p.$selected?'#eee':'transparent'};
  color:${p=>p.$selected?'#262626':'#999'};
  img {opacity:${p=>p.$selected?1:.5};}
`;
export default function BottomNav(){
 const {pathname}=useLocation();
 return <Dock><Bar aria-label="하단 메뉴">{items.map(item=><Item key={item.to} to={item.to} end $selected={item.to==='/'?pathname==='/'||pathname.startsWith('/tournaments'):pathname.startsWith(item.to)}><Asset src={item.icon} width={22} height={22}/><span>{item.label}</span></Item>)}</Bar></Dock>;
}
