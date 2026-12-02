import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import styled from 'styled-components';
import { PrimaryButton } from '../styles';
import { useToast } from './Feedback';

const Dialog = styled.dialog`
  width: min(360px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  padding: 22px;
  border: 0;
  border-radius: 20px;
  color: var(--ink);
  background: white;

  &::backdrop { background: rgb(0 0 0 / 45%); }
  h2 { font-size: 20px; }
  p { margin-top: 8px; color: #666; font-size: 14px; }
`;

const Preview = styled.div`
  position: relative;
  width: min(100%, 200px);
  aspect-ratio: 1;
  margin: 16px auto;
  overflow: hidden;
  border-radius: 50%;
  background: var(--gray);
  touch-action: none;
  user-select: none;
  cursor: grab;

  &[data-dragging] { cursor: grabbing; }
  &:focus-visible { outline-offset: 3px; }

  img { position: absolute; max-width: none; pointer-events: none; }
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 18px;

  > button:first-child { background: var(--gray); }
`;

const outputSize = 512;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function PhotoCrop({ source, title, onCancel, onApply }: {
  source: string;
  title: string;
  onCancel: () => void;
  onApply: (photo: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const applying = useRef(false);
  const titleId = useId();
  const notify = useToast();
  const [ratio, setRatio] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const width = ratio ? Math.max(1, ratio) * zoom : 1;
  const height = ratio ? Math.max(1, 1 / ratio) * zoom : 1;
  const left = (1 - width) * x / 100;
  const top = (1 - height) * y / 100;

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  useEffect(() => {
    const node = preview.current;
    if (!node) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      setZoom((current) => clamp(current + (event.deltaY < 0 ? 0.15 : -0.15), 1, 4));
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, []);

  function pan(dx: number, dy: number) {
    if (width > 1) setX((current) => clamp(current - dx * 100 / (width - 1), 0, 100));
    if (height > 1) setY((current) => clamp(current - dy * 100 / (height - 1), 0, 100));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.removeAttribute('data-dragging');
  }

  async function apply() {
    const photo = image.current;
    if (!ratio || !photo || applying.current) return;
    applying.current = true;
    setSaving(true);
    setErrorMessage('');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = outputSize;
    const draw = (source: HTMLImageElement) => {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, left * outputSize, top * outputSize, width * outputSize, height * outputSize);
      return canvas.toDataURL('image/webp', 0.9);
    };
    try {
      let result: string;
      try {
        result = draw(photo);
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== 'SecurityError') throw error;
        const remote = new Image();
        remote.crossOrigin = 'anonymous';
        remote.src = source;
        await remote.decode();
        canvas.width = outputSize;
        result = draw(remote);
      }
      if (dialog.current?.open) onApply(result);
    } catch {
      if (dialog.current?.open) setErrorMessage('사진을 조정할 수 없어요. 파일로 저장한 뒤 다시 올려 주세요.');
    } finally {
      applying.current = false;
      if (dialog.current?.open) setSaving(false);
    }
  }

  return (
    <Dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      onCancel();
    }}>
      <h2 id={titleId}>{title}</h2>
      <p>사진을 끌어서 위치를 맞춰 주세요. 마우스 휠이나 +/− 키로 확대할 수 있어요.</p>
      <Preview ref={preview} tabIndex={0} role="group" aria-label="사진 조정 영역"
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary || !ratio || saving) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setAttribute('data-dragging', '');
        }}
        onPointerMove={(event) => {
          const previous = drag.current;
          if (!previous || previous.id !== event.pointerId) return;
          const size = event.currentTarget.clientWidth;
          pan((event.clientX - previous.x) / size, (event.clientY - previous.y) / size);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        onKeyDown={(event) => {
          if (saving || event.ctrlKey || event.metaKey || event.altKey) return;
          switch (event.key) {
            case 'ArrowLeft': pan(-0.04, 0); break;
            case 'ArrowRight': pan(0.04, 0); break;
            case 'ArrowUp': pan(0, -0.04); break;
            case 'ArrowDown': pan(0, 0.04); break;
            case '+':
            case '=': setZoom((current) => clamp(current + 0.15, 1, 4)); break;
            case '-': setZoom((current) => clamp(current - 0.15, 1, 4)); break;
            default: return;
          }
          event.preventDefault();
        }}>
        <img ref={image} src={source} alt="자를 영역 미리보기"
          style={{ width: `${width * 100}%`, height: `${height * 100}%`, left: `${left * 100}%`, top: `${top * 100}%` }}
          onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          onError={() => {
            onCancel();
            notify('사진을 열 수 없어요. 다른 이미지 파일을 선택해 주세요.', 'alert');
          }} />
      </Preview>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <Actions>
        <PrimaryButton type="button" onClick={onCancel}>취소</PrimaryButton>
        <PrimaryButton type="button" disabled={!ratio || saving} onClick={() => void apply()}>적용하기</PrimaryButton>
      </Actions>
    </Dialog>
  );
}
