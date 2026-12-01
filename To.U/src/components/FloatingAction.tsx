import { Link } from 'react-router-dom';
import styled from 'styled-components';

export const FloatingAction = styled(Link)`
  position: fixed;
  z-index: 2;
  bottom: calc(var(--nav-offset) + 73px);
  left: 50%;
  translate: -50%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: white;
  box-shadow: 0 1px 7px rgb(0 0 0 / 12%);
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
`;
