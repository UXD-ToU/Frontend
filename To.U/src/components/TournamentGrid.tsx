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
  .status {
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

const Selection = styled.span`
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 21px;
  height: 21px;
  border: 2px solid var(--accent);
  border-radius: 5px;
  z-index: 1;
  color: white;
  font-weight: 700;
  [aria-pressed=true] & { background: var(--accent); }
`;

const SelectButton = styled.button`
  position: relative;

  &[aria-pressed=true]::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 2px #ffb1c6;
    border-radius: var(--radius);
    background: rgb(0 0 0 / 12%);
    pointer-events: none;
  }
`;

export function TournamentGrid({ records, hiddenSamples, limit, fromHome = false, selected = [], onToggle }: {
  records: CreatedTournament[];
  hiddenSamples: string[];
  limit?: number;
  fromHome?: boolean;
  selected?: string[];
  onToggle?: (id: string) => void;
}) {
  const cards = [
    ...records.map(({ id, recipientId, recipientName, completed, thumbnail, winnerImage }, index) => ({
      id, title: recipientName === '나' ? '나를 위한' : `${recipientName}을 위한`, count: records.slice(index).filter((record) => record.recipientId === recipientId).length, ongoing: !completed, image: completed ? (winnerImage ?? thumbnail) : thumbnail,
      path: completed ? resultPath(id) : createdPath(id),
    })),
    ...tournaments.filter(({ id }) => !hiddenSamples.includes(id)).map(({ id, title, count, ongoing }) => ({
      id, title, count, ongoing: Boolean(ongoing), image: asset(`tournament-${id}.png`),
      path: id === 'pink' ? '/tournaments/new/yujin?sample=pink' : `/tournaments/sample/${id}`,
    })),
  ];

  if (!cards.length) return <p>최근 토너먼트 기록이 없어요.</p>;

  return (
    <Grid>
      {cards.slice(0, limit ?? cards.length).map(({ id, title, count, ongoing, image, path }) => {
        const checked = selected.includes(id);
        const content = (
          <>
            {image ? <img alt="" src={image} /> : <div className="placeholder" />}
            <span className="status">{ongoing ? '진행 중' : '진행 완료'}</span>
            <p>{title}<br />토너먼트{count && count > 1 ? ` (${count})` : ''}</p>
          </>
        );
        return (
          <Card key={id} $ongoing={ongoing}>
            {onToggle
              ? <SelectButton type="button" aria-pressed={checked}
                aria-label={`${title} 토너먼트${count && count > 1 ? ` (${count})` : ''}`}
                onClick={() => onToggle(id)}>{content}<Selection aria-hidden="true">{checked ? '✓' : ''}</Selection></SelectButton>
              : <Link to={path} state={{ fromHome }}>{content}</Link>}
          </Card>
        );
      })}
    </Grid>
  );
}
