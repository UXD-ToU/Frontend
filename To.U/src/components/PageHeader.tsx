import type { ReactNode } from 'react';
import styled from 'styled-components';
import { asset } from '../styles';

const Header = styled.header`
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) 48px;
  align-items: center;
  min-height: 34px;

  h1 { grid-column: 2; text-align: center; font-size: 24px; letter-spacing: -.03em; }
`;

const Control = styled.button`
  grid-column: 1;
  grid-row: 1;
  width: 44px;
  height: 34px;
  display: flex;
  align-items: center;
`;

const End = styled.div`
  grid-column: 3;
  grid-row: 1;
  justify-self: end;
  font-size: 19px;
  font-weight: 500;
`;

export function PageHeader({ title, onBack, close, action, backLabel }: {
  title?: ReactNode;
  onBack: () => void;
  close?: boolean;
  action?: ReactNode;
  backLabel?: string;
}) {
  return (
    <Header>
      <Control type="button" aria-label={backLabel ?? (close ? '닫기' : '뒤로 가기')} onClick={onBack}>
        <img src={asset(close ? 'close.svg' : 'back.svg')} alt="" />
      </Control>
      {title && <h1>{title}</h1>}
      {action && <End>{action}</End>}
    </Header>
  );
}
