import { useRef } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../components/MobileLayout';
import type { CreatedTournament } from './tournaments/api';
import { TournamentGrid } from '../components/TournamentGrid';
import { asset } from '../styles';
import { friendAvatar, useFriends } from './friends/friendData';
import { wishlistPath } from './wishlist/data';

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
  img[data-gift-avatar] { border: 1px solid #ffb1c6; border-radius: 50%; }
  b { display: block; font-weight: 600; }
  span { color: var(--muted); }
`;

const Recent = styled.section`
  margin-top: 34px;

  h2 { font-size: 20px; line-height: 28px; letter-spacing: -.03em; }
  > a { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
`;

const giftAvatars = new Map(['jeongin', 'sohee', 'jimin', 'yujin', 'eunsu']
  .map((id) => [id, asset(`home-${id}.svg`)]));

function nextBirthdayDate(birthday: string, year: number, today: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return undefined;
  const original = Date.parse(`${birthday}T00:00:00Z`);
  if (!Number.isFinite(original) || new Date(original).toISOString().slice(0, 10) !== birthday) return undefined;
  const monthDay = birthday.slice(5);
  // A February 29 birthday next occurs in a leap year.
  for (let candidateYear = year; candidateYear <= year + 8; candidateYear++) {
    const date = `${candidateYear}-${monthDay}`;
    const time = Date.parse(`${date}T00:00:00Z`);
    if (time >= today && new Date(time).toISOString().slice(0, 10) === date) {
      return { date, days: (time - today) / 86_400_000 };
    }
  }
  return undefined;
}

export function HomePage({ onAnalyze, profilePhoto, tournaments, hiddenTournamentSamples }: {
  onAnalyze: (files: File[]) => void; profilePhoto: string; tournaments: CreatedTournament[]; hiddenTournamentSamples: string[];
}) {
  const now = new Date();
  const year = now.getFullYear();
  const today = Date.UTC(year, now.getMonth(), now.getDate());
  const birthdays = useFriends().flatMap((friend) => {
    if (friend.removed) return [];
    const next = nextBirthdayDate(friend.birthday, year, today);
    return next ? [{ ...friend, ...next }] : [];
  }).sort((a, b) => a.days - b.days).slice(0, 3);
  const [nextBirthday] = birthdays;
  const picker = useRef<HTMLInputElement>(null);
  return (
    <MobileLayout showNav>
      <HomeHeader>
        <h1><img src={asset("logo.png")} alt="ToU" /></h1>
        <Link to="/profile" aria-label="마이페이지"><img src={profilePhoto || asset('home-profile.svg')} alt="" /></Link>
      </HomeHeader>
      <Register>
        <h2>선물 후보 등록하기</h2>
        <p>사진이나 링크를 추가하면 AI가 상품 정보를 불러와요</p>
        <input ref={picker} type="file" hidden multiple accept="image/*" onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          if (files.length) onAnalyze(files);
          event.currentTarget.value = '';
        }} />
        <Actions>
          <button type="button" onClick={() => picker.current?.click()}>
            <span><img alt="" src={asset('camera.svg')} /></span>사진으로 등록
          </button>
          <Link to="/gifts/link"><span><img alt="" src={asset('chain.svg')} /></span>링크로 등록</Link>
        </Actions>
      </Register>
      <Birthday>
        {nextBirthday && <BirthdaySummary>
          <Calendar><span>생일</span><time dateTime={nextBirthday.date}>{nextBirthday.date.slice(5).replace('-', '/')}</time></Calendar>
          <div>
            <h2>{nextBirthday.days === 0
              ? <>{nextBirthday.name} 님의 생일이<br />오늘이에요!</>
              : <>{nextBirthday.name} 님의 생일이<br /><strong>{nextBirthday.days}</strong>일 남았어요!</>}</h2>
            <Link to={wishlistPath(nextBirthday.id)} state={{ fromHome: true }}>선물 후보 보러가기 →</Link>
          </div>
        </BirthdaySummary>}
        <h3>다가오는 생일</h3>
        {birthdays.length === 0 && <p>등록된 친구 생일이 없어요.</p>}
        <Birthdays>
          {birthdays.map(({ id, name, days, photo }) => (
            <li key={id}>
              <Link to={wishlistPath(id)} state={{ fromHome: true }}>
                <img src={photo || giftAvatars.get(id) || friendAvatar({ id, photo })}
                  data-gift-avatar={!photo && giftAvatars.has(id) ? '' : undefined} alt="" /><b>{name}</b><span>{days === 0 ? 'D-Day' : `D-${days}`}</span>
              </Link>
            </li>
          ))}
        </Birthdays>
      </Birthday>
      <Recent>
        <Link to="/tournaments"><h2>최근 토너먼트</h2><img alt="" src={asset('next.svg')} /></Link>
        <TournamentGrid records={tournaments} hiddenSamples={hiddenTournamentSamples} limit={2} fromHome />
      </Recent>
    </MobileLayout>
  );
}
