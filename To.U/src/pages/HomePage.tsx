import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { getHome } from '../api';
import { useQuery } from '../api/useQuery';
import { figma } from '../assets/figma';
import Asset from '../components/Asset';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import TournamentCard, { TournamentGrid } from '../components/TournamentCard';
import { MAX_PHOTOS } from '../constants';
import type { GiftDraftState } from '../types';

const Page = styled.main`
  padding: 74px ${({ theme }) => theme.layout.gutter} 120px;
`;

const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  height: 68px;
`;

/* 로고: 마스크 이미지에 글자색을 입힘 */
const Logo = styled.h1`
  width: 49px;
  height: 35px;
  margin-top: 5px;
  background: ${({ theme }) => theme.color.brown900};
  -webkit-mask: url(${figma.logoMask}) 0 0 / 49px 35px no-repeat;
  mask: url(${figma.logoMask}) 0 0 / 49px 35px no-repeat;
`;

const Profile = styled(Link)`
  display: flex;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border: 0.5px solid ${({ theme }) => theme.color.gray300};
  border-radius: ${({ theme }) => theme.radius.pill};
`;

const RegisterTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  line-height: 24px;
`;

const RegisterDesc = styled.p`
  margin: 4px 0 0 1px;
  color: ${({ theme }) => theme.color.gray400};
  font-size: 14px;
  line-height: 1.4;
`;

const RegisterButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 17px;
`;

const RegisterButton = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 58px;
  padding-left: 15px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.gray200};
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
`;

const LinkRegisterButton = styled(RegisterButton)`
  padding-left: 21px;
`;

const IconStack = styled.span`
  position: relative;
  display: flex;

  & > :last-child {
    position: absolute;
    top: 3px;
    left: 3px;
  }
`;

const BirthdayCard = styled.section`
  height: 322px;
  margin-top: 34px;
  padding: 23px 25px 0 24px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.pinkBg};
`;

const Next = styled.div`
  display: flex;
  gap: 34px;
  height: 114px;
`;

const Calendar = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  margin-top: 8px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.pink500};
`;

const Ring = styled.span`
  position: absolute;
  top: -8px;
  width: 8px;
  height: 18px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.color.gray400};
`;

const CalendarLabel = styled.span`
  position: absolute;
  top: 17px;
  left: 19px;
  padding: 0 10px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.white};
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
`;

const CalendarDate = styled.strong`
  position: absolute;
  top: 41px;
  left: 13px;
  font-size: 22px;
  font-weight: 600;
  line-height: 26px;
`;

const NextCopy = styled.div`
  padding-top: 8px;
  white-space: nowrap;

  h2 {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
  }

  em {
    color: ${({ theme }) => theme.color.pink700};
    font-style: normal;
  }

  a {
    display: inline-block;
    margin-top: 9px;
    color: ${({ theme }) => theme.color.gray400};
    font-size: 14px;
    opacity: 0.8;
  }
`;

const Upcoming = styled.div`
  padding-top: 23px;
  border-top: 1px solid ${({ theme }) => theme.color.pink100};

  h3 {
    font-size: 16px;
    font-weight: 600;
    line-height: 19px;
  }

  ul {
    display: flex;
    justify-content: space-between;
    margin-top: 16px;
  }

  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 58px;
    font-size: 12px;
    line-height: 1.4;
  }

  strong {
    margin-top: 8px;
    font-weight: 600;
  }

  small {
    color: ${({ theme }) => theme.color.gray400};
    font-size: 12px;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 28px;
  margin: 34px 0 25px;

  h2 {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.4;
  }

  a {
    display: flex;
  }
`;

export default function HomePage() {
  const home = useQuery(getHome);
  const navigate = useNavigate();
  const photoInput = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const [toast, setToast] = useState<string | undefined>(location.state?.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handlePhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_PHOTOS);
    if (files.length === 0) return;
    const state: GiftDraftState = {
      images: files.map((file) => URL.createObjectURL(file)),
      photo: files[0],
    };
    navigate('/gifts/new', { state });
  };

  return (
    <>
      <Page>
        <Header>
          <Logo aria-label="To.U" />
          <Profile to="/my" aria-label="마이페이지">
            <Asset src={figma.profile} width="100%" height="100%" fill />
          </Profile>
        </Header>

        <section>
          <RegisterTitle>선물 후보 등록하기</RegisterTitle>
          <RegisterDesc>사진이나 링크를 추가하면 AI가 상품 정보를 불러와요</RegisterDesc>
          <RegisterButtons>
            <RegisterButton type="button" onClick={() => photoInput.current?.click()}>
              <IconStack>
                <Asset src={figma.iconPhotoBg} width={30} height={30} />
                <Asset src={figma.iconPhoto} width={24} height={24} />
              </IconStack>
              사진으로 등록
            </RegisterButton>
            <LinkRegisterButton type="button" onClick={() => navigate('/gifts/link')}>
              <IconStack>
                <Asset src={figma.iconLinkBg} width={30} height={30} />
                <Asset src={figma.iconLink} width={24} height={24} />
              </IconStack>
              링크로 등록
            </LinkRegisterButton>
          </RegisterButtons>
          <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={handlePhotos} />
        </section>

        {home && (
          <>
            <BirthdayCard>
              <Next>
                <Calendar>
                  {[16, 36, 56].map((left) => (
                    <Ring key={left} style={{ left }} />
                  ))}
                  <CalendarLabel>생일</CalendarLabel>
                  <CalendarDate>{home.nextBirthday.date}</CalendarDate>
                </Calendar>
                <NextCopy>
                  <h2>
                    {home.nextBirthday.friend.name} 님의 생일이
                    <br />
                    <em>{home.nextBirthday.dDay}</em>일 남았어요!
                  </h2>
                  <Link to="/wishlist">선물 후보 보러가기 →</Link>
                </NextCopy>
              </Next>
              <Upcoming>
                <h3>다가오는 생일</h3>
                <ul>
                  {home.upcomingBirthdays.map(({ friend, dDay }) => (
                    <li key={friend.id}>
                      <Asset src={friend.avatar} width={58} height={58} fill />
                      <strong>{friend.name}</strong>
                      <small>D-{dDay}</small>
                    </li>
                  ))}
                </ul>
              </Upcoming>
            </BirthdayCard>

            <section>
              <SectionHeader>
                <h2>최근 토너먼트</h2>
                <Link to="/tournaments" aria-label="최근 토너먼트 전체 보기">
                  <Asset src={figma.chevronRight} width={10} height={17} />
                </Link>
              </SectionHeader>
              <TournamentGrid>
                {home.recentTournaments.map((tournament) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </TournamentGrid>
            </section>
          </>
        )}
      </Page>
      <BottomNav />
      <Toast message={toast} />
    </>
  );
}
