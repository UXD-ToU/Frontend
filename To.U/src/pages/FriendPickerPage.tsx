import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';
import { getFriends } from '../api';
import { useQuery } from '../api/useQuery';
import { figma } from '../assets/figma';
import Asset from '../components/Asset';
import type { RegisterOutletContext } from './GiftRegisterPage';

const Page = styled.main`
  padding: 72px ${({ theme }) => theme.layout.gutter} 32px;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 23px;
  padding: 0 2px;

  button {
    display: flex;
    font-size: 19px;
    font-weight: 500;
  }
`;

const Search = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 47px;
  margin-top: 26px;
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.gray200};

  input {
    flex: 1;
    min-width: 0;
    outline: none;
    font-size: 14px;
    font-weight: 500;
  }
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 28px;
`;

const Row = styled.label`
  display: flex;
  align-items: center;
  gap: 20px;
  height: 50px;
  cursor: pointer;
  font-size: 18px;
  font-weight: 500;

  .name {
    flex: 1;
  }

  /* 화면에는 에셋 라디오를 보여주고 input 은 키보드/스크린리더용 */
  input {
    position: absolute;
    opacity: 0;
  }

  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.color.pink500};
    outline-offset: 4px;
    border-radius: ${({ theme }) => theme.radius.md};
  }

  &:focus-within:not(:has(:focus-visible)) {
    outline: none;
  }
`;

const Empty = styled.p`
  margin-top: 40px;
  color: ${({ theme }) => theme.color.gray400};
  font-size: 14px;
  text-align: center;
`;

export default function FriendPickerPage() {
  const navigate = useNavigate();
  const { friendId, selectFriend } = useOutletContext<RegisterOutletContext>();
  const friends = useQuery(getFriends);
  const [selected, setSelected] = useState(friendId);
  const [keyword, setKeyword] = useState('');

  const visible = friends?.filter((f) => f.name.includes(keyword.trim()));

  // 주소로 바로 들어온 경우에는 등록 화면으로 이동
  const close = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('..', { replace: true }));

  const confirm = () => {
    selectFriend(selected);
    close();
  };

  return (
    <Page>
      <Header>
        <button type="button" aria-label="닫기" onClick={close}>
          <Asset src={figma.close} width={16} height={16} />
        </button>
        <button type="button" onClick={confirm}>
          확인
        </button>
      </Header>
      <Search>
        <Asset src={figma.search} width={17} height={17} />
        <input
          type="search"
          aria-label="이름으로 친구 검색"
          placeholder="이름으로 친구 검색"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </Search>
      <List>
        {visible?.map((friend) => (
          <li key={friend.id}>
            <Row>
              <Asset src={friend.avatar} width={50} height={50} fill />
              <span className="name">{friend.name}</span>
              <input
                type="radio"
                name="friend"
                checked={selected === friend.id}
                onChange={() => setSelected(friend.id)}
              />
              <Asset src={selected === friend.id ? figma.radioOn : figma.radioOff} width={18} height={18} />
            </Row>
          </li>
        ))}
      </List>
      {visible?.length === 0 && <Empty>검색 결과가 없어요</Empty>}
    </Page>
  );
}
