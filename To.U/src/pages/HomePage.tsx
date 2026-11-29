import { useToast } from '../components/Feedback';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../components/MobileLayout';
import { TournamentGrid } from '../components/TournamentGrid';
import { emptyDraft, type GiftDraft } from '../mock';
import { analyzePhoto } from '../photoAnalysis';
import { asset } from '../styles';
import { useFriends } from './friends/friendData';
import { wishlistPath } from './wishlist/data';
import { readPhotos } from '../photos';

const HomeHeader = styled.header`
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  h1 img { width: 49px; height: 35px; }
  a img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
`;

const Register = styled.section`
  margin-top: 22px;

  h2 { font-size: 20px; letter-spacing: -.03em; line-height: 24px; }
  > p:first-of-type { color: var(--muted); font-size: 14px; margin-top: 5px; letter-spacing: -.03em; }
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(8px, 4vw, 16px);
  margin-top: 20px;

  > * {
    min-width: 0;
    min-height: 58px;
    background: var(--gray);
    border-radius: var(--radius);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: clamp(5px, 2.8vw, 12px);
    font-size: 16px;
    font-weight: 600;
    letter-spacing: -.03em;
    white-space: nowrap;
    @media (max-width: 340px) { font-size: 14px; }
  }

  span {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #d4d4d4;
    display: grid;
    place-items: center;
  }
`;

const Birthday = styled.section`
  margin-top: 34px;
  border-radius: var(--radius);
  padding: 31px clamp(14px, 6.1vw, 24px) 27px;
  background: #fff2fa;

  h3 { margin-top: 23px; font-size: 16px; font-weight: 600; letter-spacing: -.03em; }
`;

const BirthdaySummary = styled.div`
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  align-items: start;
  gap: clamp(10px, 8.65vw, 34px);
  padding-bottom: 22px;
  border-bottom: 1px solid var(--pink);

  h2 {
    font-size: clamp(18px, 6.11vw, 24px);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -.03em;
  }

  strong { color: var(--accent); font-weight: inherit; }
  a { display: inline-block; margin-top: 9px; font-size: 14px; color: var(--muted); }
`;

const Calendar = styled.div`
  position: relative;
  width: 80px;
  height: 80px;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 6px;
  background: #ffb1c6;
  border-radius: var(--radius);

  &::before {
    content: '';
    position: absolute;
    top: -8px;
    left: 16px;
    width: 8px;
    height: 18px;
    border-radius: 999px;
    background: #aaa;
    box-shadow: 20px 0 #aaa, 40px 0 #aaa;
  }

  span { border-radius: 999px; background: white; padding: 1px 10px; font-size: 12px; }
  time { font-size: 22px; font-weight: 600; }
`;

const Birthdays = styled.ul`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 58px));
  justify-content: space-between;
  gap: 6px;
  margin-top: 16px;

  a { display: block; }
  li { text-align: center; font-size: 12px; line-height: 1.4; }
  img { width: 100%; aspect-ratio: 1; object-fit: contain; margin-bottom: 8px; }
  b { display: block; font-weight: 600; }
  span { color: var(--muted); }
`;

const Recent = styled.section`
  margin-top: 34px;

  h2 { font-size: 20px; line-height: 28px; letter-spacing: -.03em; }
  > a { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
`;

export function HomePage({ onStart, profilePhoto }: { onStart: (draft: GiftDraft) => void; profilePhoto: string }) {
  const navigate = useNavigate();
  const friends = useFriends().filter(({ removed }) => !removed);
  const birthdays = friends.filter(({ upcoming }) => upcoming).sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
  const nextBirthday = friends.find(({ id }) => id === 'yujin');
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  async function registerPhotos(files: FileList | null) {
    const mainPhoto = files?.[0];
    if (!files || !mainPhoto) return;
    setBusy(true);
    try {
      const photos = await readPhotos(files, 5);
      const draft = { ...emptyDraft, images: photos };
      try {
        Object.assign(draft, await analyzePhoto(mainPhoto));
        if (!draft.name) notify('일치하는 상품을 찾지 못했어요. 상품 정보를 직접 입력해 주세요.');
      } catch (cause) {
        notify(cause instanceof Error ? cause.message : '사진 분석에 실패했어요.', 'alert');
      }
      onStart(draft);
      navigate('/gifts/new');
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : '사진을 불러오지 못했어요.', 'alert');
    } finally {
      setBusy(false);
    }
  }

  return (
    <MobileLayout showNav>
      <HomeHeader>
        <h1><img src={asset("logo.png")} alt="ToU" /></h1>
        <Link to="/profile" aria-label="마이페이지"><img src={profilePhoto || asset('profile.png')} alt="" /></Link>
      </HomeHeader>
      <Register>
        <h2>선물 후보 등록하기</h2>
        <p>사진이나 링크를 추가하면 AI가 상품 정보를 불러와요</p>
        <input ref={picker} type="file" hidden multiple accept="image/*" onChange={(event) => {
          void registerPhotos(event.currentTarget.files);
          event.currentTarget.value = '';
        }} />
        <Actions>
          <button type="button" disabled={busy} onClick={() => picker.current?.click()}>
            <span><img alt="" src={asset('camera.svg')} /></span>{busy ? '불러오는 중' : '사진으로 등록'}
          </button>
          <Link to="/gifts/link"><span><img alt="" src={asset('chain.svg')} /></span>링크로 등록</Link>
        </Actions>
      </Register>
      <Birthday>
        {nextBirthday && <BirthdaySummary>
          <Calendar><span>생일</span><time dateTime={nextBirthday.birthday}>{nextBirthday.birthday.slice(5).replace('-', '/')}</time></Calendar>
          <div>
            <h2>{nextBirthday.name} 님의 생일이<br /><strong>{nextBirthday.days}</strong>일 남았어요!</h2>
            <Link to={wishlistPath(nextBirthday.id)} state={{ fromHome: true }}>선물 후보 보러가기 →</Link>
          </div>
        </BirthdaySummary>}
        <h3>다가오는 생일</h3>
        <Birthdays>
          {birthdays.map(({ id, name, days, photo }) => (
            <li key={id}>
              <Link to={wishlistPath(id)} state={{ fromHome: true }}>
                <img src={photo || asset(`${id}.png`)} alt="" /><b>{name}</b><span>D-{days}</span>
              </Link>
            </li>
          ))}
        </Birthdays>
      </Birthday>
      <Recent>
        <Link to="/tournaments"><h2>최근 토너먼트</h2><img alt="" src={asset('next.svg')} /></Link>
        <TournamentGrid limit={2} fromHome />
      </Recent>
    </MobileLayout>
  );
}
