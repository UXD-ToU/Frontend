import type { ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { wishlistAsset } from './data';

const Printer = styled.div`
  --paper-width: min(266px, 88%);
  position: relative;
  margin-top: 26px;
`;

const Slot = styled.img`
  width: 100%;
  aspect-ratio: 329 / 55;
`;

const Window = styled.div`
  position: relative;
  width: var(--paper-width);
  margin: -23px auto 0;
  container-type: inline-size;
  display: flow-root;
  clip-path: inset(0 -8px -8px);
`;

const feed = keyframes`
  from { transform: translateY(-100%); }
  to { transform: translateY(0); }
`;

const Paper = styled.div<{ $count: number; $animate: boolean }>`
  --border: 18px;
  --peek: 47px;
  --trim: ${({ $count }) => $count > 1 ? 'calc(100cqw - var(--border) - var(--peek))' : '0px'};
  display: grid;
  gap: 19px;
  padding: var(--border);
  margin-top: calc(-1 * var(--trim));
  background: #fff;
  box-shadow: 0 3px 4px rgb(74 35 41 / 32%);

  > * { display: block; min-width: 0; }
  img, .photo-placeholder {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    background: var(--gray);
  }

  > a:first-child:not(:only-child) {
    clip-path: inset(calc(var(--trim) - var(--border)) 0 0);
  }

  @media (prefers-reduced-motion: no-preference) {
    ${({ $animate, $count }) => $animate && css`
      animation: ${440 * $count}ms cubic-bezier(.32, .13, .35, 1) 180ms both ${feed};
    `}
  }
`;

export function PhotoPrinter({ photos, animate = false }: { photos: ReactNode[]; animate?: boolean }) {
  return (
    <Printer>
      <Slot src={wishlistAsset('printer.svg')} alt="" />
      {photos.length > 0 && (
        <Window>
          <Paper $count={photos.length} $animate={animate}>{photos}</Paper>
        </Window>
      )}
    </Printer>
  );
}
