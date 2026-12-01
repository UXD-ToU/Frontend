import { useState, type FormEvent } from 'react';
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

export function LinkPage({ initialUrl, onStart }: { initialUrl: string; onStart: (draft: GiftDraft) => void }) {
  const navigate = useNavigate();
  const [link, setLink] = useState(initialUrl);
  const [invalid, setInvalid] = useState(false);
  const notify = useToast();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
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

    setBusy(true);
    try {
      onStart(await analyzeGift({ url: url.href }));
      navigate('/gifts/new');
    } catch (error) {
      notify(error instanceof Error ? error.message : '상품 정보를 불러오지 못했어요. 직접 입력해 주세요.', 'alert');
      onStart({ ...emptyDraft, sourceUrl: url.href });
      navigate('/gifts/new');
    } finally {
      setBusy(false);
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
            aria-label="상품 링크" placeholder="naver.com" value={link}
            aria-invalid={invalid}
            onChange={(event) => { setLink(event.target.value); setInvalid(false); }} />
        </UrlField>
        <FormFooter>
          <PrimaryButton disabled={busy} type="submit">
            <img alt="" src={asset('ai.svg')} />{busy ? '상품 정보 불러오는 중' : 'AI로 상품 정보 불러오기'}
          </PrimaryButton>
        </FormFooter>
      </Form>
    </MobileLayout>
  );
}
