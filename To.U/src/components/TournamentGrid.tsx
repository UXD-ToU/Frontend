import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { tournaments } from '../mock';
import { asset } from '../styles';

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 15px;
`;

const Card = styled.li<{ $ongoing: boolean }>`
  overflow: hidden;
  position: relative;
  border-radius: var(--radius);
  background: ${({ $ongoing }) => $ongoing ? 'var(--pink)' : 'var(--gray)'};

  a { display: block; margin: 0; }
  a:focus-visible { outline-offset: -3px; }
  img { width: 100%; aspect-ratio: 1; object-fit: cover; }
  p {
    display: grid;
    min-height: 87px;
    padding: 12px 4px;
    place-content: center;
    text-align: center;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -.03em;
  }
  span {
    position: absolute;
    top: 10px;
    left: 10px;
    padding-inline: 8px;
    border-radius: 999px;
    background: ${({ $ongoing }) => $ongoing ? 'var(--pink)' : 'var(--gray)'};
    font-size: 12px;
    font-weight: 600;
    line-height: 23px;
  }
`;

export function TournamentGrid({ limit = tournaments.length, fromHome = false }: { limit?: number; fromHome?: boolean }) {
  return (
    <Grid>
      {tournaments.slice(0, limit).map(({ id, title, count, ongoing }) => {
        const content = (
          <>
            <img alt="" src={asset(`tournament-${id}.png`)} />
            <span>{ongoing ? '진행 중' : '진행 완료'}</span>
            <p>{title}<br />토너먼트{count && ` (${count})`}</p>
          </>
        );
        return (
          <Card key={id} $ongoing={ongoing}>
            {id === 'pink' ? <Link to="/tournaments/pink" state={{ fromHome }}>{content}</Link> : content}
          </Card>
        );
      })}
    </Grid>
  );
}
