import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { analyzeLink } from '../api';
import { figma } from '../assets/figma';
import Asset from '../components/Asset';
import { PrimaryButton } from '../components/PrimaryButton';
import Toast from '../components/Toast';
import type { GiftDraftState } from '../types';

const Form = styled.form`
  padding: 70px ${({ theme }) => theme.layout.gutter} 32px;

  h1 {
    height: 62px;
    font-size: 24px;
    font-weight: 600;
    line-height: 29px;
  }
`;

const Field = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  height: 33px;
  padding-top: 6px;
  border-bottom: 1px solid ${({ theme }) => theme.color.gray300};

  input {
    flex: 1;
    min-width: 0;
    outline: none;
    font-size: 16px;
    font-weight: 500;
    line-height: 19px;
  }
`;

/* 디자인 기준 top 446px: 키보드가 올라와도 가려지지 않는 위치 */
const Submit = styled(PrimaryButton)`
  margin-top: 281px;
`;

export default function LinkInputPage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const value = url.trim();
    if (!value.includes('.') || /\s/.test(value)) {
      setError('상품 링크를 확인해주세요');
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      const product = await analyzeLink(value);
      const state: GiftDraftState = { product };
      navigate('/gifts/new', { state });
    } catch {
      setError('상품 정보를 불러오지 못했어요');
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <h1>상품 링크를 입력해주세요</h1>
      <Field>
        <Asset src={figma.linkField} width={16} height={16} style={{ marginTop: 2 }} />
        <input
          type="url"
          inputMode="url"
          aria-label="상품 링크"
          placeholder="naver.com"
          autoFocus
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </Field>
      <Submit type="submit" disabled={loading}>
        <Asset src={figma.sparkle} width={17} height={17} />
        {loading ? '불러오는 중...' : 'AI로 상품 정보 불러오기'}
      </Submit>
      <Toast message={error} />
    </Form>
  );
}
