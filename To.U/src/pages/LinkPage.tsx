import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FormFooter } from '../components/FormFooter';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/Feedback';
import { MobileLayout } from '../components/MobileLayout';
import { emptyDraft, type GiftDraft } from '../mock';
import { analyzeGift } from '../linkAnalysis';
import { asset, FieldLine, PrimaryButton } from '../styles';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-top: 15px;

  h1 { font-size: 24px; font-weight: 600; letter-spacing: -.03em; }
`;

const UrlField = styled.div`
  position: relative;
  margin-top: 27px;

  img { position: absolute; left: 0; top: 15px; pointer-events: none; }
  input { padding-left: 24px; }
`;

const Progress = styled.div`
  margin-top: 24px;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
  button { margin-top: 12px; text-decoration: underline; color: var(--ink); }
  progress { display: block; width: 100%; margin: 12px 0; accent-color: var(--accent); }
`;

export function LinkPage({ initialUrl, onStart }: { initialUrl: string; onStart: (draft: GiftDraft) => void }) {
  const navigate = useNavigate();
  const [link, setLink] = useState(initialUrl);
  const [invalid, setInvalid] = useState(false);
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const active = useRef<AbortController | null>(null);
  const pendingUrl = useRef('');
  useEffect(() => () => { active.current?.abort(); active.current = null; }, []);
  useEffect(() => {
    if (!busy) return;
    const start = Date.now();
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [busy]);

  function manualEntry() {
    active.current?.abort();
    active.current = null;
    onStart({ ...emptyDraft, sourceUrl: pendingUrl.current });
    navigate('/gifts/new');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current) return;
    const value = link.trim();
    let url: URL;
    try {
      if (!value) throw new Error();
      url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) throw new Error();
    } catch {
      setInvalid(true);
      notify('올바른 상품 링크를 입력해 주세요.', 'alert');
      return;
    }

    const request = new AbortController();
    active.current = request;
    pendingUrl.current = url.href;
    setElapsed(0);
    setBusy(true);
    try {
      const result = await analyzeGift({ url: url.href, signal: request.signal });
      if (active.current !== request) return;
      onStart(result);
      if (!result.name || !result.brand || !result.price) notify('확인하지 못한 상품 정보는 직접 입력해 주세요.');
      else if (!result.images.length) notify('상품 사진은 직접 추가해 주세요.');
      navigate('/gifts/new');
    } catch (error) {
      if (active.current !== request) return;
      notify(error instanceof Error ? error.message : '상품 정보를 불러오지 못했어요. 직접 입력해 주세요.', 'alert');
      onStart({ ...emptyDraft, sourceUrl: url.href });
      navigate('/gifts/new');
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <MobileLayout>
      <PageHeader backLabel="홈으로 가기" onBack={() => navigate('/', { replace: true })} />
      <Form onSubmit={submit}>
        <h1>상품 링크를 입력해주세요</h1>
        <UrlField>
          <img alt="" src={asset('link.svg')} />
          <FieldLine type="text" inputMode="url" autoCapitalize="none" autoComplete="url"
            aria-label="상품 링크" placeholder="naver.com" value={link} disabled={busy}
            aria-invalid={invalid}
            onChange={(event) => { setLink(event.target.value); setInvalid(false); }} />
        </UrlField>
        {busy && <Progress role="status">
          <progress aria-label="상품 정보 분석 중" />
          <p>{elapsed < 15 ? '상품 페이지를 확인하고 있어요.' : 'AI가 상품명과 가격을 확인하고 있어요. 직접 입력할 수도 있어요.'}</p>
          <p>{elapsed}초 경과</p>
          <button type="button" onClick={manualEntry}>기다리지 않고 직접 입력하기</button>
        </Progress>}
        <FormFooter>
          <PrimaryButton disabled={busy} type="submit">
            <img alt="" src={asset('ai.svg')} />{busy ? '상품 정보 불러오는 중' : 'AI로 상품 정보 불러오기'}
          </PrimaryButton>
        </FormFooter>
      </Form>
    </MobileLayout>
  );
}
