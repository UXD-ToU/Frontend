import { useToast } from '../components/Feedback';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { BirthdayField } from '../components/BirthdayField';
import { FormFooter } from '../components/FormFooter';
import { CommunityLoading } from '../components/CommunityLoading';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { PhotoCrop } from '../components/PhotoCrop';
import { readPhotos } from '../photos';
import { asset, FieldLine, PrimaryButton } from '../styles';
import type { Profile } from './ProfilePage';

const Form = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const Avatar = styled.div`
  position: relative;
  margin: 49px auto 36px;

  > img {
    width: 120px;
    height: 120px;
    border: 1px solid var(--avatar-pink);
    border-radius: 50%;
    background: var(--gray);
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

export function ProfileEditPage({ profile, onSave, fromCommunity = false }: {
  profile: Profile;
  fromCommunity?: boolean;
  onSave: (profile: Profile) => Promise<void>;
}) {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(profile);
  const notify = useToast();
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [photoToCrop, setPhotoToCrop] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const close = () => {
    if (!savingRef.current) navigate(fromCommunity ? '/' : '/profile', { replace: true });
  };
  useEffect(() => {
    if (fromCommunity) notify('커뮤니티에서 사용할 닉네임과\n기본 프로필 정보를 입력해 주세요.');
  }, [fromCommunity, notify]);

  async function selectPhoto(files: FileList | null) {
    if (!files?.length) return;
    setLoadingPhoto(true);
    try {
      const [photo] = await readPhotos(files, 1);
      setPhotoToCrop(photo);
    } catch {
      notify('프로필 사진을 불러오지 못했어요. 이미지 파일을 다시 선택해 주세요.', 'alert');
    } finally {
      setLoadingPhoto(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current) return;
    const name = draft.name.trim();
    const nickname = draft.nickname.trim();
    if (!name || !nickname || !draft.birthday) {
      notify('이름, 커뮤니티 닉네임과 생일을 입력해 주세요.', 'alert');
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      await onSave({ ...draft, name, nickname });
      navigate(fromCommunity ? '/community' : '/profile', { replace: true });
    } catch (error) {
      notify(error instanceof Error ? error.message : '프로필을 저장하지 못했어요.', 'alert');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <MobileLayout>
      {(saving || loadingPhoto) && <CommunityLoading overlay message={saving ? '프로필을 저장하는 중이에요.' : '프로필 사진을 불러오는 중이에요.'} />}
      <div inert={saving || loadingPhoto} style={{ display: 'contents', visibility: saving || loadingPhoto ? 'hidden' : undefined }}>
      <PageHeader title="마이 프로필 수정" onBack={close} />
      <Form onSubmit={save}>
        <Avatar>
          <img alt="프로필 사진" src={draft.photo || asset('profile-placeholder.png')} />
          <button type="button" disabled={loadingPhoto || saving} aria-label="프로필 사진 변경"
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
            <FieldLine id="profile-name" maxLength={100} required autoComplete="name" placeholder="이름을 입력해 주세요"
              value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </Field>
          <Field>
            <label htmlFor="profile-nickname">커뮤니티 닉네임 <span aria-hidden="true">*</span></label>
            <FieldLine id="profile-nickname" maxLength={30} required autoComplete="nickname" placeholder="닉네임을 입력해 주세요"
              value={draft.nickname} onChange={(event) => setDraft({ ...draft, nickname: event.target.value })} />
          </Field>
          <Field>
            <label htmlFor="profile-birthday">생일 <span aria-hidden="true">*</span></label>
            <BirthdayField id="profile-birthday" autoComplete="bday" value={draft.birthday} placeholder="생일을 입력해 주세요"
              onChange={(birthday) => setDraft({ ...draft, birthday })} />
          </Field>
        </Fields>
        <FormFooter><PrimaryButton type="submit" disabled={loadingPhoto || saving}>저장하기</PrimaryButton></FormFooter>
      </Form>
      {photoToCrop && <PhotoCrop title="프로필 사진 조정" source={photoToCrop} onCancel={() => setPhotoToCrop('')}
        onApply={(photo) => {
          setDraft((current) => ({ ...current, photo }));
          setPhotoToCrop('');
        }} />}
      </div>
    </MobileLayout>
  );
}
