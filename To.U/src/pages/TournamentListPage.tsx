import styled from 'styled-components';
import { getTournaments } from '../api';
import { useQuery } from '../api/useQuery';
import BackButton from '../components/BackButton';
import BottomNav from '../components/BottomNav';
import TournamentCard, { TournamentGrid } from '../components/TournamentCard';

const Page = styled.main`
  padding: 70px ${({ theme }) => theme.layout.gutter} 120px;

  h1 {
    height: 70px;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.4;
    text-align: center;
  }
`;

export default function TournamentListPage() {
  const tournaments = useQuery(getTournaments);

  return (
    <>
      <Page>
        <BackButton top={76} />
        <h1>최근 토너먼트</h1>
        <TournamentGrid>
          {tournaments?.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </TournamentGrid>
      </Page>
      <BottomNav />
    </>
  );
}
