import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { wishlistAsset } from './data';

const Printer = styled.section`
  --paper-width: min(266px, 88%);
  position: relative;
  margin-top: 26px;

  &[data-scrollable] {
    touch-action: pan-x pinch-zoom;
    cursor: grab;
    user-select: none;

    img, a { -webkit-user-drag: none; }
    a { cursor: grab; }
    &[data-dragging], &[data-dragging] a { cursor: grabbing; }
  }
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
const photoGap = 19;

const Paper = styled.div<{ $count: number; $animate: boolean }>`
  --border: ${paperBorder}px;
  --peek: ${photoPeek}px;
  --trim: ${({ $count }) => $count > 1 ? 'calc(100cqw - var(--border) - var(--peek))' : '0px'};
  --retracted: calc(var(--peek) - var(--border)
    - ${({ $count }) => $count} * (100cqw - 2 * var(--border))
    - ${({ $count }) => ($count - 1) * photoGap}px);
  display: grid;
  gap: ${photoGap}px;
  padding: var(--border);
  margin-top: clamp(var(--retracted), var(--paper-offset, calc(-1 * var(--trim))), 0px);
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
  const paper = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [interacted, setInteracted] = useState(false);
  const scrollable = animate && photos.length > 0;

  function movePaper(delta: number) {
    const strip = paper.current;
    if (!strip || !delta) return;
    const current = parseFloat(getComputedStyle(strip).marginTop);
    // The rear edge has one photo sliver and the paper border left below the slot.
    const retracted = Math.min(0, paperBorder + photoPeek - strip.offsetHeight);
    const next = Math.max(retracted, Math.min(0, current + delta));
    strip.style.setProperty('--paper-offset', `${next}px`);
    setInteracted(true);
  }

  useEffect(() => {
    const node = printer.current;
    if (!node || !scrollable) return;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      event.preventDefault();
      movePaper(-event.deltaY * unit);
    }
    let backgroundTouch: { id: number; x: number; y: number; scrolling: boolean } | null = null;

    function startTouch(event: TouchEvent) {
      backgroundTouch = null;
      if (event.touches.length !== 1 || (event.target instanceof Node && node?.contains(event.target))) return;
      const touch = event.touches[0];
      backgroundTouch = { id: touch.identifier, x: touch.clientX, y: touch.clientY, scrolling: false };
    }

    function scrollTouch(event: TouchEvent) {
      if (!backgroundTouch || event.touches.length !== 1 || !event.cancelable) return;
      const touch = event.touches[0];
      if (touch.identifier !== backgroundTouch.id) return;
      const delta = backgroundTouch.y - touch.clientY;
      if (!backgroundTouch.scrolling && (Math.abs(delta) < 6 || Math.abs(delta) < Math.abs(touch.clientX - backgroundTouch.x))) return;
      event.preventDefault();
      movePaper(-delta);
      backgroundTouch.y = touch.clientY;
      backgroundTouch.scrolling = true;
    }

    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', startTouch, { passive: true });
    window.addEventListener('touchmove', scrollTouch, { passive: false });
    return () => {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', startTouch);
      window.removeEventListener('touchmove', scrollTouch);
    };
  }, [scrollable]);

  function begin(event: PointerEvent<HTMLElement>) {
    suppressClick.current = false;
    if (!scrollable || event.button !== 0 || !event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.target instanceof Element) {
      event.target.setPointerCapture(event.pointerId);
    }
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
      event.currentTarget.setAttribute('data-dragging', '');
    }
    const delta = event.clientY - current.y;
    current.y = event.clientY;
    movePaper(delta);
  }

  function end(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.removeAttribute('data-dragging');
    if (event.type !== 'pointerup' || event.pointerType === 'mouse' || current.moved || !current.link ||
        Math.hypot(event.clientX - current.x, event.clientY - current.startY) >= 6) return;

    // Treat a stationary touch as a tap while the browser filters gestures in the printer.
    suppressClick.current = true;
    current.link.click();
  }

  return (
    <Printer ref={printer} data-scrollable={scrollable ? '' : undefined}
      aria-label={scrollable ? '포토부스 사진' : undefined} tabIndex={scrollable ? 0 : undefined}
      onPointerDown={begin} onPointerMove={swipe} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onDragStart={(event) => { if (scrollable) event.preventDefault(); }}
      onClickCapture={(event) => {
        if (!suppressClick.current || !event.detail) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }}
      onKeyDown={(event) => {
        if (!scrollable || event.altKey || event.ctrlKey || event.metaKey) return;
        const amount = { ArrowDown: 45, ArrowUp: -45, End: Infinity, Home: -Infinity }[event.key];
        if (!amount) return;
        event.preventDefault();
        movePaper(amount);
      }}>
      <Slot src={wishlistAsset('printer.svg')} alt="" draggable={false} />
      {photos.length > 0 && (
        <Window>
          <Paper ref={paper} $count={photos.length} $animate={animate && !interacted}>{photos}</Paper>
        </Window>
      )}
    </Printer>
  );
}
