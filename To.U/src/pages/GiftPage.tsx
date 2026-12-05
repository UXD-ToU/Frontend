import { useToast } from '../components/Feedback';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FormFooter } from '../components/FormFooter';
import { MobileLayout } from '../components/MobileLayout';
import { PhotoCrop } from '../components/PhotoCrop';
import { PageHeader } from '../components/PageHeader';
import type { GiftDraft } from '../mock';
import { useFriends } from './friends/friendData';
import { readPhotos } from '../photos';
import { asset, FieldLine, PrimaryButton } from '../styles';

const GiftForm = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 15px;
`;

const RegisterButton = styled(PrimaryButton)`
  &:disabled { background: var(--gray); color: #757575; opacity: 1; }
`;

const Photos = styled.div`
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding-bottom: 3px;
`;

const Photo = styled.div`
  position: relative;
  width: 100px;
  height: 100px;
  flex: 0 0 auto;

  > img { width: 100%; height: 100%; object-fit: cover; border-radius: 18px; border: 1px solid var(--line); }
  > button { position: absolute; opacity: 0; }
  > button:hover, > button:focus-visible { opacity: 1; }

  .adjust {
    inset: 0;
    display: grid;
    place-items: center;
    border-radius: 18px;
    background: rgb(0 0 0 / 20%);
  }
  .adjust span {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--line);
  }
  .remove {
    top: 3px;
    right: 3px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #fff;
    display: grid;
    place-items: center;

    img { width: 12px; height: 12px; }
  }
  &:hover > button, &:focus-within > button { opacity: 1; }
  @media (hover: none) {
    > button { opacity: 1; }
    .adjust { background: transparent; }
  }
`;

const AddPhoto = styled.button`
  flex: 0 0 100px;
  height: 100px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--gray);
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 4px;
  padding-top: 5px;
  color: var(--muted);
  font-size: 10px;
`;

const Fields = styled.div`
  display: grid;
  gap: 31px;
  margin-top: 32px;
`;

const Field = styled.div`
  > label, > span { display: block; font-size: 18px; font-weight: 600; letter-spacing: -.03em; }
  b { color: var(--accent); font-weight: 500; }
`;

const TwoColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
`;

const FriendButton = styled.button<{ $selected: boolean }>`
  width: 100%;
  height: 40px;
  padding-top: 9px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  color: ${({ $selected }) => $selected ? 'var(--ink)' : 'var(--muted)'};
`;

const GiftedToggle = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 28px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -.03em;
  cursor: pointer;

  input {
    appearance: none;
    display: grid;
    place-items: center;
    width: 21px;
    height: 21px;
    margin: 0;
    border: 2px solid var(--accent);
    border-radius: 4px;
    cursor: pointer;
  }

  input:checked { background: var(--accent); }
  input:checked::after {
    content: '';
    width: 10px;
    height: 6px;
    border: solid white;
    border-width: 0 0 2px 2px;
    transform: translateY(-1px) rotate(-45deg);
  }
`;

const Memo = styled.textarea`
  display: block;
  width: 100%;
  min-height: 102px;
  margin-top: 6px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: transparent;
  resize: none;
`;

function RequiredLabel({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return <label htmlFor={htmlFor}>{children} <b aria-hidden="true">*</b></label>;
}

export function GiftPage({ draft, onChange, onSave, returnTo, friendPickerPath = 'friends', editing = false }: {
  draft: GiftDraft;
  onChange: (patch: Partial<GiftDraft>) => void;
  onSave: () => string | void;
  returnTo?: string;
  friendPickerPath?: string;
  editing?: boolean;
}) {
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [cropIndex, setCropIndex] = useState<number | null>(null);
  const friends = useFriends();
  const friendName = editing && draft.friendId === 'tou' ? 'To.U'
    : friends.find(({ id, removed }) => id === draft.friendId && (editing || !removed))?.name;

  const validPrice = Boolean(draft.price) && Number.isSafeInteger(Number(draft.price)) && Number(draft.price) >= 0;
  const canSave = Boolean(draft.name.trim() && friendName && validPrice) && !busy;

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const photos = await readPhotos(files, 5 - draft.images.length);
      onChange({ images: [...draft.images, ...photos] });
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : '사진을 불러오지 못했어요.', 'alert');
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;
    const destination = onSave();
    navigate(returnTo ?? destination ?? '/', { replace: true });
  }

  return (
    <MobileLayout>
      <PageHeader onBack={() => navigate(returnTo ?? (draft.sourceUrl ? '/gifts/link' : '/'), { replace: true })} />
      <GiftForm onSubmit={submit}>
        <Photos>
          {draft.images.map((src, index) => (
            <Photo key={`${index}-${src.slice(0, 32)}`}>
              <img alt={`상품 사진 ${index + 1}`} src={src} />
              <button className="adjust" type="button" disabled={busy} aria-label={`상품 사진 ${index + 1} 조정`}
                onClick={() => setCropIndex(index)}>
                <span><img src={asset('profile-pencil.svg')} alt="" /></span>
              </button>
              <button className="remove" type="button" disabled={busy} aria-label={`상품 사진 ${index + 1} 삭제`}
                onClick={() => onChange({ images: draft.images.filter((_, item) => item !== index) })}>
                <img src={asset('close.svg')} alt="" />
              </button>
            </Photo>
          ))}
          {draft.images.length < 5 && (
            <AddPhoto type="button" disabled={busy} aria-label="상품 사진 추가" onClick={() => picker.current?.click()}>
              <img alt="" src={asset('plus.svg')} />{draft.images.length}/5
            </AddPhoto>
          )}
        </Photos>
        <input ref={picker} type="file" hidden multiple accept="image/*" onChange={(event) => {
          void addPhotos(event.currentTarget.files);
          event.currentTarget.value = '';
        }} />
        <Fields>
          <Field>
            <RequiredLabel htmlFor="gift-name">상품명</RequiredLabel>
            <FieldLine id="gift-name" required placeholder="어떤 선물을 담을까요?"
              value={draft.name} onChange={(event) => onChange({ name: event.target.value })} />
          </Field>
          <Field>
            <span id="friend-label">선물할 친구 <b aria-hidden="true">*</b></span>
            <FriendButton type="button" $selected={Boolean(friendName)} aria-describedby="friend-label"
              onClick={() => navigate(friendPickerPath)}>{friendName ?? '친구를 선택해 주세요'}</FriendButton>
          </Field>
          <TwoColumns>
            <Field>
              <RequiredLabel htmlFor="gift-price">가격</RequiredLabel>
              <FieldLine id="gift-price" inputMode="numeric" required placeholder="₩ 0"
                onFocus={() => setEditingPrice(true)} onBlur={() => setEditingPrice(false)}
                value={editing && !editingPrice && draft.price ? Number(draft.price).toLocaleString('ko-KR') : draft.price} onChange={(event) => onChange({ price: event.target.value.replace(/[^0-9]/g, '') })} />
            </Field>
            <Field>
              <label htmlFor="gift-brand">브랜드</label>
              <FieldLine id="gift-brand" placeholder="브랜드를 입력해 주세요"
                value={draft.brand} onChange={(event) => onChange({ brand: event.target.value })} />
            </Field>
          </TwoColumns>
          <Field>
            <label htmlFor="gift-memo">메모</label>
            <Memo id="gift-memo" value={draft.memo} onChange={(event) => onChange({ memo: event.target.value })} />
          </Field>
          <GiftedToggle>
            선물한 상품이에요
            <input type="checkbox" role="switch" checked={draft.gifted === true}
              onChange={(event) => onChange({ gifted: event.currentTarget.checked })} />
          </GiftedToggle>
        </Fields>
        <FormFooter><RegisterButton type="submit" disabled={!canSave}>등록하기</RegisterButton></FormFooter>
      </GiftForm>
      {cropIndex !== null && draft.images[cropIndex] && (
        <PhotoCrop source={draft.images[cropIndex]} title="상품 사진 조정" onCancel={() => setCropIndex(null)}
          onApply={(photo) => {
            onChange({ images: draft.images.map((image, index) => index === cropIndex ? photo : image) });
            setCropIndex(null);
          }} />
      )}
    </MobileLayout>
  );
}
