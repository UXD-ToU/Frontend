import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { friendAvatar, useFriends } from './friends/friendData';
import { asset } from '../styles';

const Search = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  height: 47px;
  padding: 0 15px;
  border-radius: var(--radius);
  background: var(--gray);
  margin: 19px 0 28px;

  input { width: 100%; background: transparent; border: 0; font-size: 14px; }
  input::placeholder { color: var(--muted); }
`;

const FriendList = styled.fieldset`
  padding: 0;
  margin: 0;
  border: 0;
  display: grid;
  gap: 24px;

  label {
    display: grid;
    grid-template-columns: 50px 1fr 18px;
    align-items: center;
    gap: 20px;
    font-size: 18px;
    font-weight: 500;
    cursor: pointer;
  }

  img { width: 50px; height: 50px; object-fit: cover; border-radius: 50%; border: 1px solid var(--line); background: var(--gray); }

  input {
    appearance: none;
    width: 18px;
    height: 18px;
    margin: 0;
    border: 2px solid #ffb1c6;
    border-radius: 50%;
    cursor: pointer;
  }

  input:checked { background: radial-gradient(circle, #ff8ba9 0 4.5px, transparent 5px); }
`;

export function FriendPickerPage({ friendId, onSelect, returnTo = '/gifts/new', includeSelf = false }: {
  friendId: string;
  onSelect: (id: string) => void;
  returnTo?: string;
  includeSelf?: boolean;
}) {
  const navigate = useNavigate();
  const friends = useFriends().filter(({ removed }) => !removed);
  const candidates = includeSelf ? [{ id: 'tou', name: 'To.U', photo: asset('profile.png') }, ...friends] : friends;
  const [selected, setSelected] = useState(
    candidates.find(({ id }) => id === friendId)?.id ?? '',
  );
  const [query, setQuery] = useState('');
  const results = candidates.filter(({ name }) => name.includes(query.trim()));
  const close = () => navigate(returnTo, { replace: true });

  return (
    <MobileLayout>
      <PageHeader close onBack={close} action={<button type="button" disabled={!selected} onClick={() => {
        onSelect(selected);
        close();
      }}>확인</button>} />
      <Search>
        <img src={asset('search.svg')} alt="" />
        <input type="search" aria-label="이름으로 친구 검색" placeholder="이름으로 친구 검색"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </Search>
      <FriendList aria-label="선물할 친구">
        {results.map(({ id, name, photo }) => (
          <label key={id}>
            <img alt="" src={friendAvatar({ id, photo })} />
            <span>{name}</span>
            <input type="radio" name="recipient" value={id} checked={selected === id}
              onChange={() => setSelected(id)} />
          </label>
        ))}
        {results.length === 0 && <p role="status">검색 결과가 없어요.</p>}
      </FriendList>
    </MobileLayout>
  );
}
