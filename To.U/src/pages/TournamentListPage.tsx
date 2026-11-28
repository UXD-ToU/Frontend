import styled from 'styled-components';
import { getTournaments } from '../api';
import { useQuery } from '../api/useQuery';
import BackButton from '../components/BackButton';
import TournamentCard, { TournamentGrid } from '../components/TournamentCard';

const Page = styled.main`
  min-height: 100%;
  background: #fff;
  padding: 70px ${({theme}) => theme.layout.gutter} 120px;
`;
const Header = styled.header`
  height: 34px;
  margin-bottom: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  h1 { font-size:24px; font-weight:700; line-height:1.4; letter-spacing:-.72px; }
`;
export default function TournamentListPage() {
  const tournaments = useQuery(getTournaments);
  return <Page>
    <Header><BackButton top={76}/><h1>최근 토너먼트</h1></Header>
    <TournamentGrid aria-label="최근 토너먼트 목록">
      {tournaments?.map(tournament => <TournamentCard key={tournament.id} tournament={tournament}/>)}
    </TournamentGrid>
  </Page>;
}
