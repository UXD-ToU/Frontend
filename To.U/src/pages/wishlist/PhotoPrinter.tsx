import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { wishlistAsset } from './data';

const Printer = styled.section`
  --paper-width: min(266px, 88%);
  position: relative;
  margin-top: 26px;

  &[data-scrollable] { touch-action: pan-x pinch-zoom; }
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

const paperBorder = 18;
const photoPeek = 47;

const Paper = styled.div<{ $count: number; $animate: boolean }>`
  --border: ${paperBorder}px;
  --peek: ${photoPeek}px;
  --trim: ${({ $count }) => $count > 1 ? 'calc(100cqw - var(--border) - var(--peek))' : '0px'};
  display: grid;
  gap: 19px;
  padding: var(--border);
  margin-top: calc(-1 * var(--trim) * (1 - var(--paper-travel, 0)));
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

  @media (prefers-reduced-motion: no-preference) {
    ${({ $animate, $count }) => $animate && css`
      animation: ${440 * $count}ms cubic-bezier(.32, .13, .35, 1) 180ms both ${feed};
    `}
  }
`;

type Drag = {
  id: number;
  x: number;
  startY: number;
  y: number;
  moved: boolean;
  link: HTMLAnchorElement | null;
};

export function PhotoPrinter({ photos, animate = false }: { photos: ReactNode[]; animate?: boolean }) {
  const printer = useRef<HTMLElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const travel = useRef(0);
  const [progress, setProgress] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const scrollable = animate && photos.length > 1;

  // Paper travel is the hidden part of the first photo, plus the top margin.
  function movePaper(delta: number) {
    const range = (opening.current?.clientWidth ?? 0) - paperBorder - photoPeek;
    if (range <= 0 || !delta) return 0;
    const next = Math.max(0, Math.min(1, travel.current + delta / range));
    const moved = (next - travel.current) * range;
    if (moved) {
      travel.current = next;
      setProgress(next);
      setInteracted(true);
    }
    return moved;
  }

  useEffect(() => {
    const node = printer.current;
    if (!node || !scrollable) return;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (movePaper(event.deltaY * unit)) event.preventDefault();
    }
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [scrollable]);

  function begin(event: PointerEvent<HTMLElement>) {
    suppressClick.current = false;
    if (!scrollable || event.pointerType === 'mouse' || !event.isPrimary) return;
    drag.current = {
      id: event.pointerId, x: event.clientX, startY: event.clientY, y: event.clientY, moved: false,
      link: event.target instanceof Element ? event.target.closest('a') : null,
    };
  }

  function swipe(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (!current.moved) {
      const vertical = Math.abs(event.clientY - current.startY);
      const horizontal = Math.abs(event.clientX - current.x);
      if (vertical < 6 || vertical < horizontal) return;
      current.moved = true;
      suppressClick.current = true;
    }
    const delta = current.y - event.clientY;
    current.y = event.clientY;
    const remaining = delta - movePaper(delta);
    if (Math.abs(remaining) >= 1) window.scrollBy(0, remaining);
  }

  function end(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (event.type !== 'pointerup' || current.moved || !current.link ||
        Math.hypot(event.clientX - current.x, event.clientY - current.startY) >= 6) return;

    // Treat a stationary touch as a tap while the browser filters gestures in the printer.
    suppressClick.current = true;
    current.link.click();
  }

  return (
    <Printer ref={printer} data-scrollable={scrollable ? '' : undefined}
      aria-label={scrollable ? '포토부스 사진' : undefined} tabIndex={scrollable ? 0 : undefined}
      onPointerDown={begin} onPointerMove={swipe} onPointerUp={end} onPointerCancel={end}
      onClickCapture={(event) => {
        if (!suppressClick.current || !event.detail) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }}
      onKeyDown={(event) => {
        if (!scrollable || event.altKey || event.ctrlKey || event.metaKey) return;
        const amount = { ArrowDown: 45, ArrowUp: -45, End: 1000, Home: -1000 }[event.key];
        if (amount && movePaper(amount)) event.preventDefault();
      }}>
      <Slot src={wishlistAsset('printer.svg')} alt="" draggable={false} />
      {photos.length > 0 && (
        <Window ref={opening}>
          <Paper $count={photos.length} $animate={animate && !interacted} style={{ '--paper-travel': progress } as CSSProperties}>{photos}</Paper>
        </Window>
      )}
    </Printer>
  );
}
