import { useEffect, useId, useRef, useState } from 'react';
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
  label { display: grid; grid-template-columns: 60px 1fr; align-items: center; gap: 12px; margin-top: 12px; }
  input { width: 100%; accent-color: #b13259; }
`;

const Preview = styled.div`
  position: relative;
  width: min(100%, 200px);
  aspect-ratio: 1;
  margin: 16px auto;
  overflow: hidden;
  border-radius: 50%;
  background: var(--gray);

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

export function ProfilePhotoCrop({ source, onCancel, onApply }: {
  source: string;
  onCancel: () => void;
  onApply: (photo: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const titleId = useId();
  const notify = useToast();
  const [ratio, setRatio] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const width = ratio ? Math.max(1, ratio) * zoom : 1;
  const height = ratio ? Math.max(1, 1 / ratio) * zoom : 1;
  const left = (1 - width) * x / 100;
  const top = (1 - height) * y / 100;

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  function apply() {
    if (!ratio || !image.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = outputSize;
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      context.imageSmoothingQuality = 'high';
      context.drawImage(image.current, left * outputSize, top * outputSize, width * outputSize, height * outputSize);
      onApply(canvas.toDataURL('image/png'));
    } catch {
      notify('사진을 자르지 못했어요. 다시 시도해 주세요.', 'alert');
    }
  }

  return (
    <Dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      onCancel();
    }}>
      <h2 id={titleId}>프로필 사진 조정</h2>
      <p>확대와 위치를 조절해 원 안에 표시할 부분을 선택하세요.</p>
      <Preview>
        <img ref={image} src={source} alt="자를 영역 미리보기"
          style={{ width: `${width * 100}%`, height: `${height * 100}%`, left: `${left * 100}%`, top: `${top * 100}%` }}
          onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          onError={() => {
            onCancel();
            notify('사진을 열 수 없어요. 다른 이미지 파일을 선택해 주세요.', 'alert');
          }} />
      </Preview>
      <label>확대<input type="range" min="1" max="4" step="0.05" value={zoom}
        onChange={(event) => setZoom(event.currentTarget.valueAsNumber)} /></label>
      <label>좌우 위치<input type="range" min="0" max="100" value={x} disabled={width <= 1}
        onChange={(event) => setX(event.currentTarget.valueAsNumber)} /></label>
      <label>상하 위치<input type="range" min="0" max="100" value={y} disabled={height <= 1}
        onChange={(event) => setY(event.currentTarget.valueAsNumber)} /></label>
      <Actions>
        <PrimaryButton type="button" onClick={onCancel}>취소</PrimaryButton>
        <PrimaryButton type="button" disabled={!ratio} onClick={apply}>적용하기</PrimaryButton>
      </Actions>
    </Dialog>
  );
}
