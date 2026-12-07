import { useCallback, useEffect, useState } from 'react';
import { useStoredRecords } from './useStoredRecords';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ConfirmDialog, useToast } from './components/Feedback';
import { CommunityLoading } from './components/CommunityLoading';
import { MobileLayout } from './components/MobileLayout';
import { PageHeader } from './components/PageHeader';
import { asset, PrimaryButton } from './styles';
import { TournamentGrid } from './components/TournamentGrid';
import { emptyDraft, friends, tournaments as samples, type Friend, type GiftDraft } from './mock';
import { FriendsContext } from './pages/friends/friendData';
import { FriendDetailPage, FriendEditorPage, FriendsPage } from './pages/friends/FriendsPages';
import { Community } from './pages/community/Community';
import { getProfile, saveProfile } from './pages/community/api';
import { AnalysisPage, type AnalysisRequest } from './pages/AnalysisPage';
import { FriendPickerPage } from './pages/FriendPickerPage';
import { GiftPage } from './pages/GiftPage';
import { HomePage } from './pages/HomePage';
import { LinkPage } from './pages/LinkPage';
import { ProfilePage, type Profile } from './pages/ProfilePage';
import { ProfileEditPage } from './pages/ProfileEditPage';
import { SharedTournamentPage, TournamentSelectionPage } from './pages/tournaments/TournamentSelectionPage';
import { getTournament, type CreatedTournament } from './pages/tournaments/api';
import { TournamentMatchPage } from './pages/TournamentMatchPage';
import { giftPath, initialWishlistGifts, type WishlistGift } from './pages/wishlist/data';
import { WishlistEditFlow } from './pages/wishlist/WishlistEditFlow';
import { RecipientWishlistPage, WishlistGiftPage, WishlistPage } from './pages/wishlist/WishlistPages';

const Section = styled.section`
  margin-top: 38px;

  > p { margin-bottom: 16px; }
`;

const DeleteControl = styled.button`
  display: grid;
  min-width: 44px;
  min-height: 34px;
  justify-items: end;
  align-items: center;
  font-size: 15px;
`;

const DeleteFooter = styled.div`
  position: sticky;
  bottom: 0;
  margin: auto calc(-1 * var(--page-inset)) 0;
  padding: 13px var(--page-inset) max(40px, env(safe-area-inset-bottom));
  background: white;
  border-radius: 14px 14px 0 0;
  box-shadow: 0 -2px 12px rgb(0 0 0 / 13%);
  text-align: center;

  p { margin-bottom: 9px; color: var(--muted); font-size: 14px; }
`;

function TournamentPage({ records, hiddenSamples, onDelete }: {
  records: CreatedTournament[];
  hiddenSamples: string[];
  onDelete: (ids: string[]) => void;
}) {
  const navigate = useNavigate();
  const notify = useToast();
  const [deleting, setDeleting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  function toggleMode() {
    setDeleting((active) => !active);
    setSelected([]);
  }
  const hasRecords = records.length > 0 || samples.some(({ id }) => !hiddenSamples.includes(id));
  return (
    <MobileLayout showNav={!deleting}>
      <PageHeader title="최근 토너먼트" onBack={() => deleting ? toggleMode() : navigate('/')} action={hasRecords && (
        <DeleteControl type="button" aria-label={deleting ? '삭제 모드 닫기' : '최근 토너먼트 기록 삭제'}
          aria-expanded={deleting} onClick={toggleMode}>
          {deleting ? '닫기' : <img src={asset('wishlist/delete-icon.svg')} alt="" />}
        </DeleteControl>
      )} />
      <Section>
        <TournamentGrid records={records} hiddenSamples={hiddenSamples} selected={selected}
          onToggle={deleting ? (id) => setSelected((current) => current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id]) : undefined} />
      </Section>
      {deleting && <DeleteFooter>
        <p aria-live="polite">{selected.length ? `${selected.length}개 선택됨` : '삭제할 토너먼트를 선택해 주세요.'}</p>
        <PrimaryButton type="button" disabled={!selected.length} onClick={() => setConfirming(true)}>기록 삭제하기</PrimaryButton>
      </DeleteFooter>}
      {confirming && <ConfirmDialog title={`선택한 토너먼트 기록 ${selected.length}개를 삭제할까요?`} confirmLabel="삭제하기"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          onDelete(selected);
          setConfirming(false);
          toggleMode();
          notify('토너먼트 기록을 삭제했어요.');
        }} />}
    </MobileLayout>
  );
}

export function App() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<AnalysisRequest | null>(null);
  const [linkInput, setLinkInput] = useState('');
  const [draft, setDraft] = useState<GiftDraft>(emptyDraft);
  const [friendList, setFriendList] = useStoredRecords('tou:friends:v1', friends);
  const [gifts, setGifts] = useStoredRecords<WishlistGift>('tou:gifts:v1', initialWishlistGifts);
  const [tournaments, setTournaments] = useStoredRecords<CreatedTournament>('tou:tournaments:v1', []);
  const [hiddenSamples, setHiddenSamples] = useStoredRecords<string>('tou:hidden-tournament-samples:v1', []);
  const [profile, setProfile] = useState<Profile>({ name: '', nickname: '', birthday: '', photo: '' });
  const [notifications, setNotifications] = useState(true);
  const [profileStatus, setProfileStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const needsProfile = pathname === '/profile' || pathname.startsWith('/profile/') || pathname === '/community' || pathname.startsWith('/community/');
  const fromCommunity = new URLSearchParams(search).get('from') === 'community';
  const profileComplete = Boolean(profile.name.trim() && profile.nickname.trim() && profile.birthday);
  const loadProfile = useCallback(async () => {
    setProfileStatus('loading');
    try {
      const saved = await getProfile();
      setProfile(saved ?? { name: '', nickname: '', birthday: '', photo: '' });
      setProfileStatus('ready');
    } catch { setProfileStatus('error'); }
  }, []);
  useEffect(() => { if (needsProfile && profileStatus === 'idle') void loadProfile(); }, [needsProfile, profileStatus, loadProfile]);
  const notify = useToast();

  useEffect(() => {
    setFriendList((current) => current.some(({ id }) => id === 'jiho')
      ? current.filter(({ id }) => id !== 'jiho')
      : current);
  }, [setFriendList]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname, search]);
  useEffect(() => {
    if (pathname !== '/gifts/analyzing') setAnalysis(null);
  }, [pathname]);

  const markTournamentComplete = useCallback((id: string, winnerImage?: string) => {
    setTournaments((current) => current.some((record) => record.id === id && (!record.completed || (winnerImage !== undefined && record.winnerImage !== winnerImage)))
      ? current.map((record) => record.id === id ? { ...record, completed: true, winnerImage: winnerImage ?? record.winnerImage } : record)
      : current);
  }, [setTournaments]);

  useEffect(() => {
    if (pathname !== '/' && pathname !== '/tournaments') return;
    const ongoing = tournaments.filter(({ completed, winnerImage }) => !completed || winnerImage === undefined);
    if (!ongoing.length) return;

    const controller = new AbortController();
    const refresh = () => {
      ongoing.forEach(({ id }) => {
        void getTournament(id, controller.signal).then(({ winnerId, candidates }) => {
          if (winnerId && !controller.signal.aborted) markTournamentComplete(id, candidates.find((candidate) => candidate.id === winnerId)?.image ?? '');
        }).catch(() => { /* Retain the last known status while offline. */ });
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 10000);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [pathname, tournaments, markTournamentComplete]);

  function startAnalysis(request: AnalysisRequest) {
    if (request.kind === 'link') setLinkInput(request.url);
    setAnalysis(request);
    navigate('/gifts/analyzing');
  }

  const completeAnalysis = useCallback((result: GiftDraft) => {
    setDraft(result);
    setLinkInput(result.sourceUrl);
  }, []);

  function updateDraft(patch: Partial<GiftDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function saveGift() {
    const gift = { ...draft, name: draft.name.trim(), id: crypto.randomUUID() };
    setGifts((current) => [gift, ...current]);
    setDraft(emptyDraft);
    setLinkInput('');
    notify('선물 후보를 등록했어요.');
    return giftPath(gift.id);
  }

  function saveFriend(updated: Friend) {
    setFriendList((current) => current.some(({ id }) => id === updated.id)
      ? current.map((friend) => friend.id === updated.id ? updated : friend)
      : [...current, updated]);
  }

  if (needsProfile && profileStatus !== 'ready') return <MobileLayout showNav>
    {profileStatus === 'error' ? <p role="status">프로필을 불러오지 못했어요.</p> : <CommunityLoading message="프로필을 확인하는 중이에요." />}
    {profileStatus === 'error' && <button type="button" onClick={() => void loadProfile()}>다시 시도</button>}
  </MobileLayout>;

  return (
    <FriendsContext.Provider value={friendList.filter(({ id }) => id !== 'jiho')}>
      <Routes>
        <Route index element={<HomePage onAnalyze={(files) => startAnalysis({ kind: 'image', files })} profilePhoto={profile.photo} tournaments={tournaments} hiddenTournamentSamples={hiddenSamples} />} />
        <Route path="gifts/link" element={<LinkPage initialUrl={linkInput || draft.sourceUrl}
          onAnalyze={(url) => startAnalysis({ kind: 'link', url })} />} />
        <Route path="gifts/analyzing" element={<AnalysisPage request={analysis} onComplete={completeAnalysis} />} />
        <Route path="gifts/new" element={<GiftPage draft={draft} onChange={updateDraft} onSave={saveGift} />} />
        <Route path="gifts/new/friends" element={<FriendPickerPage friendId={draft.friendId}
          onSelect={(friendId) => updateDraft({ friendId })} />} />
        <Route path="tournaments" element={<TournamentPage records={tournaments} hiddenSamples={hiddenSamples}
          onDelete={(ids) => {
            const selectedSamples = samples.filter(({ id }) => ids.includes(id)).map(({ id }) => id);
            if (selectedSamples.length) setHiddenSamples((current) => [...new Set([...current, ...selectedSamples])]);
            if (ids.length > selectedSamples.length) {
              setTournaments((current) => current.filter(({ id }) => !ids.includes(id)));
            }
          }} />} />
        <Route path="tournaments/pink" element={<TournamentMatchPage onFinish={markTournamentComplete} />} />
        <Route path="tournaments/sample/:sampleId" element={<TournamentMatchPage creatorResult
          onFinish={markTournamentComplete} />} />
        <Route path="tournaments/new/:friendId" element={<TournamentSelectionPage gifts={gifts}
          onCreate={(record) => setTournaments((current) => [record, ...current])} />} />
        <Route path="tournaments/shared/:tournamentId" element={<SharedTournamentPage records={tournaments}
          gifts={gifts} onFinish={markTournamentComplete} />} />
        <Route path="tournaments/play/:tournamentId" element={<TournamentMatchPage onFinish={markTournamentComplete} />} />
        <Route path="tournaments/result/:tournamentId" element={<TournamentMatchPage creatorResult
          onFinish={markTournamentComplete} />} />
        <Route path="wishlist" element={<WishlistPage gifts={gifts} />} />
        <Route path="wishlist/:friendId" element={<RecipientWishlistPage gifts={gifts} />} />
        <Route path="wishlist/gifts/:giftId" element={<WishlistGiftPage gifts={gifts}
          onDelete={(id) => setGifts((current) => current.filter((gift) => gift.id !== id))} />} />
        <Route path="wishlist/gifts/:giftId/edit/*" element={<WishlistEditFlow gifts={gifts}
          onUpdate={(updated) => setGifts((current) => current.map((gift) => gift.id === updated.id ? updated : gift))} />} />
        <Route path="friends" element={<FriendsPage />} />
        <Route path="friends/new" element={<FriendEditorPage onSave={saveFriend} />} />
        <Route path="friends/:friendId" element={<FriendDetailPage
          onRemove={(id) => {
            setFriendList((current) => current.map((friend) => friend.id === id ? { ...friend, removed: true } : friend));
            setGifts((current) => current.filter((gift) => gift.friendId !== id));
          }} />} />
        <Route path="friends/:friendId/edit" element={<FriendEditorPage onSave={saveFriend} />} />
        <Route path="community/*" element={profileComplete ? <Community /> : <Navigate to="/profile/edit?from=community" replace />} />
        <Route path="profile" element={<ProfilePage profile={profile} notifications={notifications}
          onToggleNotifications={() => setNotifications((enabled) => !enabled)} />} />
        <Route path="profile/edit" element={<ProfileEditPage profile={profile} fromCommunity={fromCommunity} onSave={async (updated) => { setProfile(await saveProfile(updated)); }} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </FriendsContext.Provider>
  );
}
