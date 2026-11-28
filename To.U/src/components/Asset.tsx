import { useState, type CSSProperties } from 'react';
import styled, { css } from 'styled-components';

const Slot = styled.span<{ $missing: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  ${({ $missing, theme }) =>
    $missing &&
    css`
      background: ${theme.color.gray200};
      border-radius: 4px;
    `}
`;

const Img = styled.img<{ $fill: boolean }>`
  ${({ $fill }) =>
    $fill &&
    css`
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: inherit;
    `}
`;

interface Props {
  src: string;
  alt?: string;
  width: number | string;
  height: number | string;
  /** 사진류는 true(영역 채움), 아이콘(SVG)은 원본 크기 유지 */
  fill?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** 피그마 에셋 표시. 파일이 없으면 회색 자리표시를 보여줍니다. */
export default function Asset({ src, alt = '', width, height, fill = false, className, style }: Props) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const missing = failedSrc === src;

  return (
    <Slot className={className} style={{ width, height, ...style }} $missing={missing}>
      {!missing && <Img src={src} alt={alt} $fill={fill} onError={() => setFailedSrc(src)} />}
    </Slot>
  );
}
