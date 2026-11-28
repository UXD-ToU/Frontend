import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { readPhotos } from '../photos';
import { asset, ErrorText, FieldLine, PrimaryButton } from '../styles';
import type { Profile } from './ProfilePage';

const Form = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-bottom: 17px;
`;

const Avatar = styled.div`
  position: relative;
  margin: 49px auto 36px;

  > img {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
  }

  > button {
    position: absolute;
    right: 0;
    bottom: 0;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--pink);
  }
`;

const Fields = styled.div`
  display: grid;
  gap: 32px;
`;

const Field = styled.div`
  label {
    display: block;
    font-size: 18px;
    line-height: 20px;
    font-weight: 600;
    letter-spacing: -.03em;
  }

  label span { color: var(--accent); }
`;

const DateField = styled.div`
  position: relative;

  > span, > img { position: absolute; pointer-events: none; }
  > span { left: 0; bottom: 6px; color: var(--muted); }
  > img { right: 1px; bottom: 7px; }
  &:focus-within > span { display: none; }
`;

const DateInput = styled(FieldLine)<{ $empty: boolean }>`
  color: ${({ $empty }) => $empty ? 'transparent' : 'inherit'};
  padding-right: 26px;
  &:focus { color: inherit; }
  &::-webkit-calendar-picker-indicator {
    position: absolute;
    right: 0;
    bottom: 4px;
    width: 22px;
    height: 26px;
    padding: 0;
    opacity: 0;
    cursor: pointer;
  }
`;

const Footer = styled.div`
  margin-top: auto;
  padding-top: 32px;
`;

export function ProfileEditPage({ profile, onSave }: {
  profile: Profile;
  onSave: (profile: Profile) => void;
}) {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState('');
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const close = () => navigate('/profile', { replace: true });

  async function selectPhoto(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    setLoadingPhoto(true);
    try {
      const [photo] = await readPhotos(files, 1);
      setDraft((current) => ({ ...current, photo }));
    } catch {
      setError('프로필 사진을 불러오지 못했어요. 이미지 파일을 다시 선택해 주세요.');
    } finally {
      setLoadingPhoto(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const nickname = draft.nickname.trim();
    if (!name || !nickname) {
      setError('이름과 커뮤니티 닉네임을 입력해 주세요.');
      return;
    }
    onSave({ ...draft, name, nickname });
    close();
  }

  return (
    <MobileLayout>
      <PageHeader title="마이 프로필 수정" onBack={close} />
      <Form onSubmit={save}>
        <Avatar>
          <img alt="프로필 사진" src={draft.photo || asset('profile-placeholder.png')} />
          <button type="button" disabled={loadingPhoto} aria-label="프로필 사진 변경"
            onClick={() => fileInput.current?.click()}>
            <img alt="" src={asset('profile-pencil.svg')} />
          </button>
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={(event) => {
            void selectPhoto(event.currentTarget.files);
            event.currentTarget.value = '';
          }} />
        </Avatar>
        <Fields>
          <Field>
            <label htmlFor="profile-name">이름 <span aria-hidden="true">*</span></label>
            <FieldLine id="profile-name" required autoComplete="name" placeholder="이름을 입력해 주세요"
              value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </Field>
          <Field>
            <label htmlFor="profile-nickname">커뮤니티 닉네임 <span aria-hidden="true">*</span></label>
            <FieldLine id="profile-nickname" required autoComplete="nickname" placeholder="닉네임을 입력해 주세요"
              value={draft.nickname} onChange={(event) => setDraft({ ...draft, nickname: event.target.value })} />
          </Field>
          <Field>
            <label htmlFor="profile-birthday">생일 <span aria-hidden="true">*</span></label>
            <DateField>
              <DateInput id="profile-birthday" type="date" autoComplete="bday" required $empty={!draft.birthday}
                value={draft.birthday} onChange={(event) => setDraft({ ...draft, birthday: event.target.value })} />
              {!draft.birthday && <span aria-hidden="true">생일을 입력해 주세요</span>}
              <img src={asset('profile-calendar.svg')} alt="" />
            </DateField>
          </Field>
        </Fields>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Footer><PrimaryButton type="submit" disabled={loadingPhoto}>저장하기</PrimaryButton></Footer>
      </Form>
    </MobileLayout>
  );
}
