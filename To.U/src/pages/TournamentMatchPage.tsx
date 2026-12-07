import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { useToast } from '../components/Feedback';
import { FormFooter } from '../components/FormFooter';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { shareLink } from '../shareLink';
import { asset, PrimaryButton } from '../styles';
import { tournaments } from '../mock';
import { communityAsset } from './community/data';
import { initialWishlistGifts } from './wishlist/data';
import { finishTournament, getTournament, playPath, resultPath, type Candidate, type Tournament } from './tournaments/api';

const demo = initialWishlistGifts.filter(({ id }) => ['yujin-mp3', 'yujin-fleece'].includes(id))
  .reverse().map(({ id, name, price, images }) => ({ id, name, price, image: images[0] }));

const Prompt = styled.h2`
  margin-top: 78px;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -.03em;

  strong { color: #ff9db6; font-weight: inherit; }
`;

const Round = styled.p`
  align-self: center;
  margin-top: 36px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--pink);
`;

const Pair = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 40px;
`;

const Vs = styled.span`
  position: absolute;
  top: calc((100% - 88px));
  left: 50%;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ffb1c6;
  font-size: 14px;
  pointer-events: none;
`;

const Card = styled.div`
  overflow: hidden;
  width: 100%;
  border-radius: var(--radius);
  background: var(--gray);
  text-align: center;

  &[aria-pressed=true], &[data-winner] { background: var(--pink); }
  &[aria-pressed=true] { outline: 2px solid #ffb1c6; outline-offset: -2px; }
  img { width: 100%; aspect-ratio: 1; object-fit: cover; }
  span {
    display: grid;
    min-height: 88px;
    place-items: center;
    padding: 8px 12px;
    overflow-wrap: anywhere;
    font-weight: 500;
    letter-spacing: -.03em;
  }
  &[data-winner] {
    align-self: center;
    width: min(232px, 100%);
    margin-top: 27px;
  }
  &[data-winner] span { min-height: 104px; }
`;

const Footer = styled(FormFooter)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  > button:first-child { background: var(--line); }
`;

type BracketStep = { round: Candidate[]; winners: Candidate[]; choices: string[] };

function advance(step: BracketStep, picked: Candidate): BracketStep {
  const winners = [...step.winners, picked];
  const choices = [...step.choices, picked.id];
  const remaining = step.round.slice(winners.length * 2);
  if (remaining.length >= 2) return { ...step, winners, choices };
  return { round: [...winners, ...remaining], winners: [], choices };
}

const GiftImage = styled.div`
  width: 100%;
  aspect-ratio: 1;
  background: var(--gray);
`;

function GiftPhoto({ gift }: { gift: Candidate }) {
  return gift.image ? <img src={gift.image} alt="" /> : <GiftImage />;
}

function Match({ tournament, creatorResult, onFinish }: {
  tournament: Tournament; creatorResult?: boolean; onFinish: (id: string, winnerImage?: string) => void;
}) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const notify = useToast();
  const [history, setHistory] = useState<BracketStep[]>([{ round: tournament.candidates, winners: [], choices: [] }]);
  const [selected, setSelected] = useState<Candidate>();
  const [winner, setWinner] = useState<Candidate | undefined>(
    creatorResult ? tournament.candidates.find(({ id }) => id === tournament.winnerId) : undefined,
  );
  const [busy, setBusy] = useState(false);
  const [firstWinner, setFirstWinner] = useState(tournament.winnerId);
  const submitting = useRef(false);
  const match = history[history.length - 1];
  const pair = match.round.slice(match.winners.length * 2, match.winners.length * 2 + 2);
  const title = match.round.length === 2 ? '결승'
    : `${2 ** Math.ceil(Math.log2(match.round.length))}강 · ${match.winners.length + 1}/${Math.floor(match.round.length / 2)}`;

  function back() {
    if (submitting.current) return;
    if (winner && !creatorResult) {
      setHistory([{ round: tournament.candidates, winners: [], choices: [] }]);
      setSelected(undefined);
      setWinner(undefined);
    } else if (history.length > 1) {
      setHistory((current) => current.slice(0, -1));
      setSelected(undefined);
    } else {
      navigate(state?.fromHome ? '/' : '/tournaments');
    }
  }

  async function next() {
    if (!selected || submitting.current) return;
    const step = advance(match, selected);
    if (step.round.length > 1) {
      setHistory((current) => [...current, step]);
      setSelected(undefined);
      return;
    }

    submitting.current = true;
    setBusy(true);
    try {
      if (tournament.id) {
        const result = await finishTournament(tournament.id, step.choices);
        setFirstWinner(result.firstWinnerId);
        onFinish(tournament.id, tournament.candidates.find(({ id }) => id === result.firstWinnerId)?.image ?? '');
      }
      setWinner(step.round[0]);
      setSelected(undefined);
    } catch (error) {
      notify(error instanceof Error ? error.message : '결과를 저장하지 못했어요. 다시 시도해 주세요.', 'alert');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function shareResult(gift: Candidate) {
    const title = `토너먼트 최종 선물 · ${gift.name}`;
    try {
      if (!tournament.id || (!creatorResult && firstWinner && firstWinner !== gift.id)) {
        if (navigator.share) await navigator.share({ text: title });
        else {
          await navigator.clipboard.writeText(title);
          notify('토너먼트 결과를 복사했어요.');
        }
        return;
      }
      const result = await shareLink(new URL(resultPath(tournament.id), location.origin).href, title);
      if (result === 'copied') notify('결과 링크를 복사했어요.');
      if (result === 'unavailable') notify('결과 링크를 복사할 수 없어요.', 'alert');
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notify('결과를 공유하지 못했어요.', 'alert');
    }
  }

  return (
    <MobileLayout>
      <PageHeader title="토너먼트" onBack={back} />
      {winner ? (
        <>
          <Prompt><strong>최종 선물</strong>이 결정되었어요</Prompt>
          <Card data-winner><GiftPhoto gift={winner} /><span>{winner.name}</span></Card>
          <FormFooter>
            <PrimaryButton onClick={() => void shareResult(winner)}>
              <img src={communityAsset('share')} alt="" />결과 공유하기
            </PrimaryButton>
          </FormFooter>
        </>
      ) : creatorResult ? (
        <Prompt>아직 토너먼트 결과가 없어요.<br /><Link to={playPath(tournament.id)}>토너먼트 참여하기</Link></Prompt>
      ) : (
        <>
          <Prompt>내가 <strong>받고 싶은 선물</strong>을 선택해주세요</Prompt>
          <Round>{title}</Round>
          <Pair>
            {pair.map((gift) => (
              <Card as="button" type="button" key={gift.id} aria-pressed={selected?.id === gift.id}
                disabled={busy} onClick={() => setSelected(gift)}>
                <GiftPhoto gift={gift} /><span>{gift.name}</span>
              </Card>
            ))}
            <Vs aria-hidden="true">VS</Vs>
          </Pair>
          <Footer>
            <PrimaryButton disabled={busy} onClick={back}>뒤로 가기</PrimaryButton>
            <PrimaryButton disabled={!selected || busy} onClick={() => void next()}>다음으로</PrimaryButton>
          </Footer>
        </>
      )}
    </MobileLayout>
  );
}

export function TournamentMatchPage({ creatorResult = false, onFinish }: {
  creatorResult?: boolean; onFinish: (id: string, winnerImage?: string) => void;
}) {
  const { tournamentId, sampleId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<Tournament>();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tournamentId) return;
    const controller = new AbortController();
    setError('');
    getTournament(tournamentId, controller.signal).then(setData).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : '토너먼트를 불러오지 못했어요.');
    });
    return () => controller.abort();
  }, [tournamentId]);

  const sample = tournaments.find(({ id }) => id === sampleId);
  const example = sample?.winner ? {
    id: '',
    candidates: [{ id: sample.id, name: sample.winner, image: asset(`tournament-${sample.id}.png`), price: '' }],
    winnerId: sample.id,
  } : undefined;
  const tournament = sampleId ? example : tournamentId ? (data?.id === tournamentId ? data : undefined)
    : { id: '', candidates: demo, winnerId: null };
  if (tournament) return <Match key={`${tournament.id}:${creatorResult}`} tournament={tournament}
    creatorResult={creatorResult} onFinish={onFinish} />;
  return <MobileLayout>
    <PageHeader title="토너먼트" onBack={() => navigate('/')} />
    <Prompt role={error ? 'alert' : 'status'}>{error || (sampleId ? '토너먼트를 찾을 수 없어요.' : '토너먼트를 불러오고 있어요.')}</Prompt>
  </MobileLayout>;
}
