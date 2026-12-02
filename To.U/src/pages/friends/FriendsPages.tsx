import { ConfirmDialog, useToast } from '../../components/Feedback';
import { startTransition, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { BirthdayField } from '../../components/BirthdayField';
import { FormFooter } from '../../components/FormFooter';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import type { Friend } from '../../mock';
import { readPhotos } from '../../photos';
import { asset, FieldLine, PrimaryButton } from '../../styles';
import { friendAvatar, useFriends } from './friendData';

const ListHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 34px;

  h1 { font-size: 28px; letter-spacing: -.03em; }
  a { display: grid; width: 44px; height: 34px; place-items: center end; }
`;

const Search = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  height: 47px;
  margin-top: 26px;
  padding-inline: 15px;
  border-radius: var(--radius);
  background: var(--gray);

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    background: transparent;
    font-size: 16px;
  }
  input::placeholder { color: var(--muted); font-size: 14px; }
`;

const FriendList = styled.ul`
  display: grid;
  gap: 24px;
  margin-top: 24px;

  a { display: flex; align-items: center; gap: 20px; font-size: 18px; font-weight: 500; }
  img { width: 50px; height: 50px; object-fit: cover; border-radius: 50%; border: 1px solid var(--line); background: var(--gray); }
`;

const Empty = styled.p`
  margin-top: 24px;
  color: #666;
  text-align: center;
`;

const Portrait = styled.img`
  width: 120px;
  height: 120px;
  border: 1px solid var(--avatar-pink);
  border-radius: 50%;
  background: var(--gray);
  object-fit: cover;
`;

const Summary = styled.section`
  margin-top: 49px;
  text-align: center;

  > img { margin-inline: auto; }
  h1 { margin-top: 17px; font-size: 28px; overflow-wrap: anywhere; }
`;

const Birthday = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 6px;
  color: var(--muted);
  font-size: 18px;
`;

const Tags = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 15px;

  li { padding: 4px 9px; border-radius: 999px; background: var(--pink); font-size: 12px; font-weight: 600; }
`;

const DetailActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: auto;
  padding: 32px 0 17px;

  a {
    display: grid;
    min-height: 55px;
    place-items: center;
    border-radius: var(--radius);
    background: var(--line);
    font-weight: 600;
  }
`;

const EditForm = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const PictureControl = styled.div`
  position: relative;
  margin: 49px auto 36px;

  button {
    position: absolute;
    right: 0;
    bottom: 0;
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border-radius: 50%;
    background: #ffb1c6;
  }
`;

const Fields = styled.div`
  display: grid;
  gap: 32px;

  label {
    display: block;
    font-size: 18px;
    font-weight: 600;
    line-height: 20px;
    letter-spacing: -.03em;
  }
  label span { color: var(--accent); }
`;

export function FriendsPage() {
  const [query, setQuery] = useState('');
  const results = useFriends()
    .filter((friend) => !friend.removed && friend.name.includes(query.trim()))
    .sort((a, b) => a.name.localeCompare(b.name, 'ko-KR'));

  return (
    <MobileLayout showNav>
      <ListHeader>
        <h1>친구</h1>
        <Link to="/friends/new" aria-label="친구 추가"><img src={asset('friend-plus.svg')} alt="" /></Link>
      </ListHeader>
      <Search>
        <img src={asset('search.svg')} alt="" />
        <input type="search" aria-label="이름으로 친구 검색" placeholder="이름으로 친구 검색"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </Search>
      <FriendList>
        {results.map((friend) => (
          <li key={friend.id}>
            <Link to={`/friends/${friend.id}`}><img src={friendAvatar(friend)} alt="" />{friend.name}</Link>
          </li>
        ))}
      </FriendList>
      {results.length === 0 && <Empty role="status">검색 결과가 없어요.</Empty>}
    </MobileLayout>
  );
}

export function FriendDetailPage({ onRemove }: { onRemove: (id: string) => void }) {
  const { friendId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const notify = useToast();
  const friend = useFriends().find(({ id, removed }) => id === friendId && !removed);
  if (!friend) return <Navigate to="/friends" replace />;
  const [, month, day] = friend.birthday.split('-');
  const tags = friend.relation.split(',').map((tag) => tag.trim()).filter(Boolean);

  return (
    <MobileLayout>
      <PageHeader onBack={() => navigate(state?.fromHome === true ? '/' : '/friends')} />
      <Summary>
        <Portrait src={friendAvatar(friend)} alt="" />
        <h1>{friend.name}</h1>
        <Birthday><img src={asset('cake.svg')} alt="" /><time dateTime={friend.birthday}>{Number(month)}월 {Number(day)}일</time></Birthday>
        {tags.length > 0 && <Tags>{[...new Set(tags)].map((tag) => <li key={tag}>{tag}</li>)}</Tags>}
      </Summary>
      <DetailActions>
        <Link to="edit">정보 수정</Link>
        <PrimaryButton type="button" onClick={() => setConfirming(true)}>친구 삭제</PrimaryButton>
      </DetailActions>
      {confirming && <ConfirmDialog title={`${friend.name} 님을 친구 목록에서 삭제할까요?`} confirmLabel="삭제하기"
        onCancel={() => setConfirming(false)} onConfirm={() => {
          setConfirming(false);
          startTransition(() => {
            onRemove(friend.id);
            navigate('/friends', { replace: true });
          });
          notify('친구를 삭제했어요.');
        }} />}
    </MobileLayout>
  );
}

function Editor({ initial, onSave }: { initial?: Friend; onSave: (friend: Friend) => void }) {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Friend>(initial ?? { id: '', name: '', birthday: '', relation: '', photo: '' });
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  async function selectPhoto(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const [photo] = await readPhotos(files, 1);
      setDraft((current) => ({ ...current, photo }));
    } catch {
      notify('사진을 불러오지 못했어요.', 'alert');
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      notify('이름을 입력해 주세요.', 'alert');
      return;
    }
    const friend = { ...draft, id: draft.id || crypto.randomUUID(), name, relation: draft.relation.trim() };
    startTransition(() => {
      onSave(friend);
      navigate(`/friends/${friend.id}`, { replace: true });
    });
  }

  return (
    <MobileLayout>
      <PageHeader title={initial ? '프로필 수정' : '친구 추가'} onBack={() => navigate(initial ? `/friends/${initial.id}` : '/friends')} />
      <EditForm onSubmit={save}>
        <PictureControl>
          <Portrait src={friendAvatar(draft)} alt="친구 프로필 사진" />
          <button type="button" aria-label="프로필 사진 변경" disabled={busy} onClick={() => fileInput.current?.click()}>
            <img src={asset('profile-pencil.svg')} alt="" />
          </button>
          <input type="file" accept="image/*" ref={fileInput} hidden onChange={(event) => {
            void selectPhoto(event.currentTarget.files);
            event.currentTarget.value = '';
          }} />
        </PictureControl>
        <Fields>
          <div>
            <label htmlFor="friend-name">이름 <span aria-hidden="true">*</span></label>
            <FieldLine id="friend-name" required placeholder="이름을 입력해 주세요" value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </div>
          <div>
            <label htmlFor="friend-birthday">생일 <span aria-hidden="true">*</span></label>
            <BirthdayField id="friend-birthday" value={draft.birthday} placeholder="생일을 선택해 주세요"
              onChange={(birthday) => setDraft({ ...draft, birthday })} />
          </div>
          <div>
            <label htmlFor="friend-relation">관계</label>
            <FieldLine id="friend-relation" placeholder="관계를 입력해 주세요" value={draft.relation}
              onChange={(event) => setDraft({ ...draft, relation: event.target.value })} />
          </div>
        </Fields>
        <FormFooter><PrimaryButton type="submit" disabled={busy}>등록하기</PrimaryButton></FormFooter>
      </EditForm>
    </MobileLayout>
  );
}

export function FriendEditorPage({ onSave }: { onSave: (friend: Friend) => void }) {
  const { friendId } = useParams();
  const friend = useFriends().find(({ id, removed }) => id === friendId && !removed);
  if (friendId && !friend) return <Navigate to="/friends" replace />;
  return <Editor key={friendId ?? 'new'} initial={friend} onSave={onSave} />;
}
