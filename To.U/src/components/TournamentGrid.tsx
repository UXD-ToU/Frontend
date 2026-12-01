import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { tournaments } from '../mock';
import { asset } from '../styles';
import { createdPath, resultPath, type CreatedTournament } from '../pages/tournaments/api';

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

  a, button { display: block; width: 100%; margin: 0; }
  a:focus-visible, button:focus-visible { outline-offset: -3px; }
  img, .placeholder { width: 100%; aspect-ratio: 1; object-fit: cover; }
  .placeholder { background: #ddd; }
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

export function TournamentGrid({ records, hiddenSamples, limit, fromHome = false, onDelete }: {
  records: CreatedTournament[];
  hiddenSamples: string[];
  limit?: number;
  fromHome?: boolean;
  onDelete?: (id: string, sample: boolean) => void;
}) {
  const cards = [
    ...records.map(({ id, recipientName, count, completed, thumbnail }) => ({
      id, title: recipientName === '나' ? '나를 위한' : `${recipientName}을 위한`, count, ongoing: !completed, image: thumbnail,
      path: completed ? resultPath(id) : createdPath(id), sample: false,
    })),
    ...tournaments.filter(({ id }) => !hiddenSamples.includes(id)).map(({ id, title, count, ongoing }) => ({
      id, title, count, ongoing: Boolean(ongoing), image: asset(`tournament-${id}.png`), sample: true,
      path: id === 'pink' ? '/tournaments/new/yujin?sample=pink' : `/tournaments/sample/${id}`,
    })),
  ];

  if (!cards.length) return <p>최근 토너먼트 기록이 없어요.</p>;

  return (
    <Grid>
      {cards.slice(0, limit ?? cards.length).map(({ id, title, count, ongoing, image, path, sample }) => {
        const content = (
          <>
            {image ? <img alt="" src={image} /> : <div className="placeholder" />}
            <span>{ongoing ? '진행 중' : '진행 완료'}</span>
            <p>{title}<br />토너먼트{count && ` (${count})`}</p>
          </>
        );
        return (
          <Card key={id} $ongoing={ongoing}>
            {onDelete
              ? <button type="button" aria-label={`${title} 토너먼트${count ? ` (${count})` : ''} 삭제`}
                onClick={() => onDelete(id, sample)}>{content}</button>
              : <Link to={path} state={{ fromHome }}>{content}</Link>}
          </Card>
        );
      })}
    </Grid>
  );
}
