import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { analyzePhoto, createGift, getFriends } from '../api';
import { useQuery } from '../api/useQuery';
import { figma } from '../assets/figma';
import Asset from '../components/Asset';
import BackButton from '../components/BackButton';
import { PrimaryButton } from '../components/PrimaryButton';
import Toast from '../components/Toast';
import { MAX_PHOTOS } from '../constants';
import type { GiftDraftState, ProductInfo } from '../types';

/** 친구 선택 화면(하위 라우트)과 공유하는 값 */
export interface RegisterOutletContext {
  friendId: string;
  selectFriend: (id: string) => void;
}

const Form = styled.form`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: 117px ${({ theme }) => theme.layout.gutter} 41px;
`;

const Photos = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: 14px;
  height: 100px;
  overflow-x: auto;
`;

const Photo = styled.div`
  flex-shrink: 0;
  width: 100px;
  height: 100px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.color.gray300};
  border-radius: ${({ theme }) => theme.radius.photo};
  background: ${({ theme }) => theme.color.gray200};
`;

const AddPhoto = styled(Photo).attrs({ as: 'label' })`
  position: relative;
  cursor: pointer;

  & > .plus {
    position: absolute;
    top: 33px;
    left: 38px;
    transform: rotate(45deg);
  }

  small {
    position: absolute;
    top: 63px;
    width: 100%;
    color: ${({ theme }) => theme.color.gray400};
    font-size: 10px;
    text-align: center;
  }
`;

const Fields = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 157fr) minmax(0, 156fr);
  gap: 32px 16px;
  margin-top: 36px;
`;

const Label = styled.span`
  display: block;
  font-size: 18px;
  font-weight: 600;
  line-height: 21px;

  em {
    color: ${({ theme }) => theme.color.pink500};
    font-style: normal;
  }
`;

const Field = styled.label<{ $full?: boolean }>`
  grid-column: ${({ $full }) => ($full ? '1 / -1' : 'auto')};
  height: 60px;
  border-bottom: 1px solid ${({ theme }) => theme.color.gray300};
`;

const inputStyle = `
  display: block;
  width: 100%;
  margin-top: 14px;
  outline: none;
  font-size: 16px;
  line-height: 19px;
  text-align: left;
`;

const Input = styled.input`
  ${inputStyle}
`;

const FriendButton = styled.button<{ $empty: boolean }>`
  ${inputStyle}
  color: ${({ theme, $empty }) => ($empty ? theme.color.gray400 : theme.color.brown900)};
`;

const Memo = styled.label`
  display: block;
  margin-top: 32px;

  textarea {
    display: block;
    width: 100%;
    height: 100px;
    margin-top: 6px;
    padding: 12px 15px;
    resize: none;
    outline: none;
    border: 1px solid ${({ theme }) => theme.color.gray300};
    border-radius: ${({ theme }) => theme.radius.md};
    font-size: 16px;
  }
`;

const Footer = styled.div`
  margin-top: auto;
  padding-top: 24px;
`;

const formatPrice = (digits: string) => (digits ? `₩ ${Number(digits).toLocaleString('ko-KR')}` : '');

export default function GiftRegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // 친구 선택 화면을 다녀와도 처음 받은 초기값을 유지
  const [draft] = useState(() => (location.state ?? {}) as GiftDraftState);
  const friends = useQuery(getFriends);

  const [images, setImages] = useState<string[]>(draft.images ?? [figma.productSample]);
  const [name, setName] = useState(draft.product?.name ?? '');
  const [price, setPrice] = useState(draft.product ? String(draft.product.price) : '');
  const [brand, setBrand] = useState(draft.product?.brand ?? '');
  const [memo, setMemo] = useState('');
  const [friendId, setFriendId] = useState('');
  const [analyzing, setAnalyzing] = useState(Boolean(draft.photo));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string>();

  // 사진 등록: AI 분석 결과로 비어 있는 칸만 채움
  useEffect(() => {
    if (!draft.photo) return;
    let alive = true;
    analyzePhoto(draft.photo)
      .then((product: ProductInfo) => {
        if (!alive) return;
        setName((prev) => prev || product.name);
        setPrice((prev) => prev || String(product.price));
        setBrand((prev) => prev || product.brand);
      })
      .catch(() => alive && setMessage('상품 정보를 불러오지 못했어요'))
      .finally(() => alive && setAnalyzing(false));
    return () => {
      alive = false;
    };
  }, [draft]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(undefined), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  const addPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(event.target.files ?? []).map((file) => URL.createObjectURL(file));
    setImages((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
    event.target.value = '';
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !friendId || !price) {
      setMessage('상품명, 친구, 가격을 입력해주세요');
      return;
    }
    setSaving(true);
    try {
      await createGift({ name: name.trim(), price: Number(price), brand, memo, friendId, images });
      navigate('/', { replace: true, state: { toast: '선물 후보를 등록했어요' } });
    } catch {
      setMessage('등록하지 못했어요');
      setSaving(false);
    }
  };

  const friendName = friends?.find((f) => f.id === friendId)?.name;
  const pickingFriend = location.pathname.endsWith('/friends');

  if (pickingFriend) {
    const context: RegisterOutletContext = { friendId, selectFriend: setFriendId };
    return <Outlet context={context} />;
  }

  return (
    <Form onSubmit={handleSubmit}>
      <BackButton />
      <Photos>
        {images.map((src, index) => (
          <Photo key={`${src}-${index}`}>
            <Asset src={src} alt={`상품 사진 ${index + 1}`} width="100%" height="100%" fill />
          </Photo>
        ))}
        {images.length < MAX_PHOTOS && (
          <AddPhoto aria-label="사진 추가">
            <Asset className="plus" src={figma.plus} width={22.63} height={22.63} />
            <small>
              {images.length}/{MAX_PHOTOS}
            </small>
            <input type="file" accept="image/*" multiple hidden onChange={addPhotos} />
          </AddPhoto>
        )}
      </Photos>

      <Fields>
        <Field $full>
          <Label>
            상품명 <em>*</em>
          </Label>
          <Input
            placeholder={analyzing ? 'AI가 상품 정보를 불러오는 중...' : '어떤 선물을 담을까요?'}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field as="div" $full>
          <Label>
            선물할 친구 <em>*</em>
          </Label>
          <FriendButton
            type="button"
            $empty={!friendName}
            onClick={() => navigate('friends', { state: draft })}
          >
            {friendName ?? '친구를 선택해 주세요'}
          </FriendButton>
        </Field>
        <Field>
          <Label>
            가격 <em>*</em>
          </Label>
          <Input
            inputMode="numeric"
            placeholder="₩ 0"
            value={formatPrice(price)}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 10))}
          />
        </Field>
        <Field>
          <Label>브랜드</Label>
          <Input placeholder="브랜드를 입력해 주세요" value={brand} onChange={(e) => setBrand(e.target.value)} />
        </Field>
      </Fields>

      <Memo>
        <Label>메모</Label>
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} />
      </Memo>

      <Footer>
        <PrimaryButton type="submit" disabled={saving}>
          등록하기
        </PrimaryButton>
      </Footer>
      <Toast message={message} />
    </Form>
  );
}
