import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FormFooter } from '../components/FormFooter';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/Feedback';
import { MobileLayout } from '../components/MobileLayout';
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

export function LinkPage({ initialUrl, onAnalyze }: { initialUrl: string; onAnalyze: (url: string) => void }) {
  const navigate = useNavigate();
  const [link, setLink] = useState(initialUrl);
  const [invalid, setInvalid] = useState(false);
  const notify = useToast();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = link.trim();
    let url: URL;
    try {
      if (!value) throw new Error();
      url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password || url.port) throw new Error();
    } catch {
      setInvalid(true);
      notify('올바른 상품 링크를 입력해 주세요.', 'alert');
      return;
    }

    onAnalyze(url.href);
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
          <PrimaryButton type="submit">
            <img alt="" src={asset('ai.svg')} />AI로 상품 정보 불러오기
          </PrimaryButton>
        </FormFooter>
      </Form>
    </MobileLayout>
  );
}
