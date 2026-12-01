import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useToast } from '../components/Feedback';
import { MobileLayout } from '../components/MobileLayout';
import { asset } from '../styles';
import { analyzeGift } from '../linkAnalysis';
import { emptyDraft, type GiftDraft } from '../mock';
import { analyzePhoto } from '../photoAnalysis';
import { readPhotos } from '../photos';

export type AnalysisRequest = { kind: 'image'; files: File[] } | { kind: 'link'; url: string };

const background = 'linear-gradient(180deg, var(--pink), transparent), linear-gradient(180deg, #fff 73%, #f8f8f8)';

const Screen = styled.div`
  position: relative;
  align-self: center;
  width: min(calc(100% + 2 * var(--page-inset)), 393px);
  margin-top: clamp(0px, calc(15.14dvh - 68px), 61px);
  text-align: center;
`;

const Gift = styled.img`
  width: min(calc(100% - 34px), 359px, 52dvh);
  height: auto;
  margin-inline: auto;
`;

const fill = keyframes`
  0% { width: 8%; }
  10% { width: 38%; }
  35% { width: 70%; }
  70% { width: 89%; }
  100% { width: 97%; }
`;

const Progress = styled.div<{ $link: boolean }>`
  width: min(217px, 70%);
  height: 14px;
  margin: max(-38px, -9.67vw, -5.5dvh) auto 0;
  position: relative;
  border-radius: 200px;
  overflow: hidden;
  background: var(--gray);

  &::after {
    content: '';
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #ffb1c6;
    width: 8%;
    animation: ${fill} ${({ $link }) => $link ? '75s' : '45s'} ease-out forwards;
  }
`;

const Copy = styled.div`
  margin-top: clamp(22px, 8dvh, 68px);
  font-weight: 600;
  letter-spacing: -.03em;

  h1 { font-size: 24px; font-weight: inherit; line-height: 29px; }
  p { margin-top: 4px; color: var(--line); font-size: 16px; line-height: 19px; }
`;

export function AnalysisPage({ request, onComplete }: {
  request: AnalysisRequest | null;
  onComplete: (draft: GiftDraft) => void;
}) {
  const navigate = useNavigate();
  const notify = useToast();

  useEffect(() => {
    if (!request) return;
    const input = request;
    const controller = new AbortController();

    function finish(draft: GiftDraft) {
      onComplete(draft);
      navigate('/gifts/new', { replace: true });
    }

    async function run() {
      if (controller.signal.aborted) return;
      if (input.kind === 'link') {
        let result: GiftDraft;
        try {
          result = await analyzeGift({ url: input.url, signal: controller.signal });
          if (controller.signal.aborted) return;
          if (!result.name || !result.brand || !result.price) notify('확인하지 못한 상품 정보는 직접 입력해 주세요.');
          else if (!result.images.length) notify('상품 사진은 직접 추가해 주세요.');
        } catch (error) {
          if (controller.signal.aborted) return;
          notify(error instanceof Error ? error.message : '상품 정보를 불러오지 못했어요. 직접 입력해 주세요.', 'alert');
          result = { ...emptyDraft, sourceUrl: input.url };
        }
        finish(result);
      } else {
        let images: string[];
        try {
          images = await readPhotos(input.files, 5);
        } catch (error) {
          if (controller.signal.aborted) return;
          notify(error instanceof Error ? error.message : '사진을 불러오지 못했어요.', 'alert');
          navigate('/', { replace: true });
          return;
        }
        if (controller.signal.aborted) return;

        const draft = { ...emptyDraft, images };
        try {
          Object.assign(draft, await analyzePhoto(input.files[0], controller.signal));
          if (controller.signal.aborted) return;
          if (!draft.name) notify('일치하는 상품을 찾지 못했어요. 상품 정보를 직접 입력해 주세요.');
        } catch (error) {
          if (controller.signal.aborted) return;
          notify(error instanceof Error ? error.message : '사진 분석에 실패했어요.', 'alert');
        }
        finish(draft);
      }
    }

    queueMicrotask(() => { void run(); });
    return () => controller.abort();
  }, [request, onComplete, navigate, notify]);

  if (!request) return <Navigate to="/" replace />;

  return (
    <MobileLayout background={background}>
      <Screen>
        <Gift alt="" src={asset('analysis-gift.png')} width="359" height="359" />
        <Progress $link={request.kind === 'link'} role="progressbar" aria-label="상품 정보 분석 중" />
        <Copy role="status">
          <h1>{request.kind === 'image' ? '이미지를 분석하고 있어요' : '링크를 분석하고 있어요'}</h1>
          <p>조금만 기다려주세요</p>
        </Copy>
      </Screen>
    </MobileLayout>
  );
}
