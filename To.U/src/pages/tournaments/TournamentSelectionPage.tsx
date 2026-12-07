import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { useToast } from '../../components/Feedback';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { shareLink } from '../../shareLink';
import { PrimaryButton } from '../../styles';
import { useFriends } from '../friends/friendData';
import { selfRecipient, wishlistPath, type WishlistGift } from '../wishlist/data';
import { createTournament, createdPath, getTournament, playPath, resultPath, shareableImage, type Candidate, type CreatedTournament, type Tournament } from './api';

const maximum = 16;
const Prompt = styled.p`
  margin: 22px 0 16px;
  text-align: center;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: -.03em;

  strong { color: #ff9db6; font-weight: inherit; }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  row-gap: 12px;
  margin-bottom: 116px;
`;

const CandidateCard = styled.button`
  width: 100%;
  display: block;
  text-align: left;

  > div { position: relative; width: 100%; aspect-ratio: 1; background: var(--gray); }
  img { width: 100%; height: 100%; object-fit: cover; }
  &[aria-pressed=true] > div::after {
    position: absolute;
    inset: 0;
    content: '';
    background: rgb(38 38 38 / 30%);
    box-shadow: inset 0 0 0 2px #ffb1c6;
  }
  span {
    z-index: 1;
    position: absolute;
    top: 10px;
    right: 10px;
    display: grid;
    place-items: center;
    width: 21px;
    height: 21px;
    border: 2px solid #ff7a9e;
    border-radius: 4px;
    color: white;
    font-weight: 700;
  }
  &[aria-pressed=true] span { background: #ffb1c6; border-color: #ffb1c6; }
  p { margin: 7px 4px 3px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  small { color: var(--muted); font-size: 14px; }
  &:disabled { cursor: default; }
`;

const Footer = styled.div`
  position: fixed;
  z-index: 1;
  inset: auto 0 0;
  width: min(100%, var(--mobile-width));
  margin-inline: auto;
  padding: 13px var(--page-inset) max(40px, env(safe-area-inset-bottom));
  background: white;
  border-radius: 14px 14px 0 0;
  box-shadow: 0 -2px 12px rgb(0 0 0 / 13%);

  input {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--line);
    border-radius: 8px;
    margin-bottom: 8px;
  }
  p { margin-bottom: 9px; color: #757575; font-size: 14px; text-align: center; }
`;

function CandidateList({ candidates, selected, onToggle }: {
  candidates: Candidate[]; selected: string[]; onToggle?: (id: string) => void;
}) {
  return <Grid>{candidates.map(({ id, image, name, price }) => {
    const checked = selected.includes(id);
    return <li key={id}><CandidateCard type="button" aria-pressed={checked} disabled={!onToggle}
      onClick={() => onToggle?.(id)}>
      <div>{image && <img src={image} alt="" />}<span aria-hidden="true">{checked ? '✓' : ''}</span></div>
      <p>{name}</p>
      {price && <small>{Number(price).toLocaleString('ko-KR')}원</small>}
    </CandidateCard></li>;
  })}</Grid>;
}

const asCandidate = ({ id, name, images, price }: WishlistGift): Candidate => ({
  id, name, image: images[0] ?? '', price,
});

function ShareFooter({ share, busy, disabled, publicUrl, showLink }: {
  share: () => void; busy?: boolean; disabled?: boolean; publicUrl?: string; showLink?: boolean;
}) {
  return <Footer>
    {publicUrl && showLink && <input aria-label="공유 링크" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} />}
    <p>2개 이상 선택해주세요.</p>
    <PrimaryButton type="button" disabled={busy || disabled} onClick={share}>
      {busy ? '공유 링크 만드는 중' : '토너먼트 공유하기'}
    </PrimaryButton>
  </Footer>;
}

export function TournamentSelectionPage({ gifts, onCreate }: {
  gifts: WishlistGift[]; onCreate: (record: CreatedTournament) => void;
}) {
  const { friendId } = useParams();
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const notify = useToast();
  const friends = useFriends();
  const recipient = [selfRecipient, ...friends].find(({ id }) => id === friendId);
  const [selected, setSelected] = useState<string[]>(() =>
    friendId === 'yujin' && new URLSearchParams(search).get('sample') === 'pink' ? ['yujin-fleece', 'yujin-mp3'] : [],
  );
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const firstClickedGift = useRef<WishlistGift>(undefined);
  if (!recipient) return <Navigate to="/wishlist" replace />;
  const recipientId = recipient.id;
  const recipientName = recipient.id === selfRecipient.id ? '나' : recipient.name;
  const collection = gifts.filter((gift) => gift.friendId === recipient.id);
  const selectedGifts = selected.flatMap((id) => collection.find((gift) => gift.id === id) ?? []);
  const back = new URLSearchParams(search).has('sample') ? (state?.fromHome ? '/' : '/tournaments')
    : wishlistPath(recipient.id) + (state?.grid ? '?view=grid' : '');

  async function share() {
    if (saving.current || selectedGifts.length < 2) return;
    saving.current = true;
    setBusy(true);
    try {
      const firstGift = firstClickedGift.current ?? selectedGifts[0];
      const stillSelected = selected.some((id) => id === firstGift.id);
      const [tournament, firstPhoto] = await Promise.all([
        createTournament(selectedGifts),
        stillSelected ? '' : shareableImage(firstGift.images[0]).catch(() => ''),
      ]);
      onCreate({
        id: tournament.id, recipientId, recipientName, count: tournament.candidates.length,
        thumbnail: tournament.candidates.find(({ id }) => id === firstGift.id)?.image ?? firstPhoto,
      });
      const url = new URL(playPath(tournament.id), location.origin).href;
      let showLink = false;
      try {
        const result = await shareLink(url, '선물 토너먼트');
        if (result === 'copied') notify('토너먼트 링크를 복사했어요.');
        showLink = result === 'unavailable';
      } catch {
        showLink = true;
        notify('공유 링크를 직접 복사해 주세요.', 'alert');
      }
      navigate(createdPath(tournament.id), { replace: true, state: { fromCreation: true, wishlistBack: back, fromHome: state?.fromHome, showLink } });
    } catch (error) {
      notify(error instanceof Error ? error.message : '공유 링크를 만들지 못했어요.', 'alert');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return <MobileLayout>
    <PageHeader title="토너먼트" onBack={() => navigate(back, { state: { fromHome: state?.fromHome } })} />
    <Prompt><strong>{recipientName}</strong>{recipientName === '나' ? '를' : '을'} 위한 선물 후보를 선택해주세요</Prompt>
    <CandidateList candidates={collection.map(asCandidate)} selected={selected} onToggle={busy ? undefined : (id) => {
      if (selected.length === maximum && !selected.includes(id)) {
        notify(`선물은 최대 ${maximum}개까지 선택할 수 있어요.`);
        return;
      }
      firstClickedGift.current ??= collection.find((gift) => gift.id === id);
      setSelected((current) => current.includes(id) ? current.filter((picked) => picked !== id) : [...current, id]);
    }} />
    <ShareFooter busy={busy} disabled={selectedGifts.length < 2} share={() => void share()} />
  </MobileLayout>;
}

export function SharedTournamentPage({ records, gifts, onFinish }: {
  records: CreatedTournament[]; gifts: WishlistGift[]; onFinish: (id: string, winnerImage?: string) => void;
}) {
  const { tournamentId = '' } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const notify = useToast();
  const [showLink, setShowLink] = useState(state?.showLink === true);
  const [data, setData] = useState<Tournament>();
  const [error, setError] = useState('');
  const record = records.find(({ id }) => id === tournamentId);
  const publicUrl = new URL(playPath(tournamentId), location.origin).href;

  useEffect(() => {
    if (!record) return;
    const controller = new AbortController();
    getTournament(tournamentId, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setData(result);
      if (result.winnerId) onFinish(result.id, result.candidates.find(({ id }) => id === result.winnerId)?.image ?? '');
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : '토너먼트를 불러오지 못했어요.');
    });
    return () => controller.abort();
  }, [record, tournamentId, onFinish]);

  if (!record) return <Navigate to={playPath(tournamentId)} replace />;
  const tournament = data?.id === tournamentId ? data : undefined;
  if (tournament?.winnerId) return <Navigate to={resultPath(tournamentId)} replace />;
  const picked = tournament?.candidates ?? [];
  const saved = new Map(picked.map((candidate) => [candidate.id, candidate]));
  const local = gifts.filter(({ friendId }) => friendId === record.recipientId).map(asCandidate);
  const visible = [...local.map((candidate) => saved.get(candidate.id) ?? candidate),
    ...picked.filter(({ id }) => !local.some((candidate) => candidate.id === id))];

  async function share() {
    try {
      const result = await shareLink(publicUrl, '선물 토너먼트');
      if (result === 'copied') notify('토너먼트 링크를 복사했어요.');
    } catch {
      notify('공유 링크를 직접 복사해 주세요.', 'alert');
    }
    setShowLink(true);
  }

  return <MobileLayout>
    <PageHeader title="토너먼트" onBack={() => navigate(state?.fromCreation ? state.wishlistBack : state?.fromHome ? '/' : '/tournaments',
      { state: { fromHome: state?.fromHome } })} />
    <Prompt><strong>{record.recipientName}</strong>{record.recipientName === '나' ? '를' : '을'} 위한 선물 후보를 선택해주세요</Prompt>
    {error && <p role="alert">{error}</p>}
    {tournament && <CandidateList candidates={visible} selected={picked.map(({ id }) => id)} />}
    <ShareFooter disabled={!tournament} publicUrl={publicUrl} showLink={showLink} share={() => void share()} />
  </MobileLayout>;
}
