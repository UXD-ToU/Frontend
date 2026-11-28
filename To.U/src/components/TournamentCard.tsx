import styled from 'styled-components';
import type { Tournament } from '../types';
import { withObjectParticle } from '../utils/korean';
import Asset from './Asset';

export const TournamentGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 15px;
`;

const Card = styled.li<{ $ongoing: boolean }>`
  position: relative;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $ongoing }) => ($ongoing ? theme.color.pink100 : theme.color.gray200)};
`;

const Thumbnail = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  > span { position: absolute; inset: 0; }
`;

const Badge = styled.span<{ $ongoing: boolean }>`
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 0 8px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $ongoing }) => ($ongoing ? theme.color.pink100 : theme.color.gray200)};
  font-size: 12px;
  font-weight: 600;
  line-height: 22.8px;
`;

const Title = styled.p`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 87px;
  padding: 12px 4px;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.2;
`;

export default function TournamentCard({ tournament }: { tournament: Tournament }) {
  const { friendName, round, status, thumbnail } = tournament;
  const ongoing = status === 'ongoing';

  return (
    <Card $ongoing={ongoing}>
      <Thumbnail>
        <Asset src={thumbnail} alt={`${friendName} 토너먼트 상품`} width="100%" height="100%" fill />
      </Thumbnail>
      <Badge $ongoing={ongoing}>{ongoing ? '진행 중' : '진행 완료'}</Badge>
      <Title>
        <span>{withObjectParticle(friendName)} 위한</span>
        <span>토너먼트{round ? ` (${round})` : ''}</span>
      </Title>
    </Card>
  );
}
