import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from './components/MobileLayout';
import { PageHeader } from './components/PageHeader';
import { TournamentGrid } from './components/TournamentGrid';
import { emptyDraft, friends, type Friend, type GiftDraft } from './mock';
import { FriendsContext } from './pages/friends/friendData';
import { FriendDetailPage, FriendEditorPage, FriendsPage } from './pages/friends/FriendsPages';
import { FriendPickerPage } from './pages/FriendPickerPage';
import { GiftPage } from './pages/GiftPage';
import { HomePage } from './pages/HomePage';
import { LinkPage } from './pages/LinkPage';
import { ProfilePage, type Profile } from './pages/ProfilePage';
import { ProfileEditPage } from './pages/ProfileEditPage';
import { initialWishlistGifts, type WishlistGift } from './pages/wishlist/data';
import { WishlistEditFlow } from './pages/wishlist/WishlistEditFlow';
import { RecipientWishlistPage, WishlistGiftPage, WishlistPage } from './pages/wishlist/WishlistPages';

const Section = styled.section`
  margin-top: 38px;

  > p { margin-bottom: 16px; }
  a { color: #a63054; }
`;

const Notification = styled.p`
  position: fixed;
  z-index: 2;
  bottom: calc(var(--nav-offset) + 70px);
  left: 50%;
  translate: -50%;
  border-radius: 999px;
  padding: 12px 20px;
  background: var(--ink);
  color: white;
  white-space: nowrap;
`;

function TournamentPage() {
  const navigate = useNavigate();
  return (
    <MobileLayout showNav>
      <PageHeader title="최근 토너먼트" onBack={() => navigate('/')} />
      <Section><TournamentGrid /></Section>
    </MobileLayout>
  );
}

function TabPage({ title, children }: { title: string; children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <MobileLayout showNav>
      <PageHeader title={title} onBack={() => navigate('/')} />
      <Section>{children}</Section>
    </MobileLayout>
  );
}

export function App() {
  const { pathname, search } = useLocation();
  const [draft, setDraft] = useState<GiftDraft>(emptyDraft);
  const [friendList, setFriendList] = useState(friends);
  const [gifts, setGifts] = useState<WishlistGift[]>(initialWishlistGifts);
  const [profile, setProfile] = useState<Profile>({ name: '', nickname: '', birthday: '', photo: '' });
  const [notifications, setNotifications] = useState(true);
  const [notice, setNotice] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname, search]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function updateDraft(patch: Partial<GiftDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function saveGift() {
    const gift = { ...draft, name: draft.name.trim(), id: crypto.randomUUID() };
    setGifts((current) => [gift, ...current]);
    setDraft(emptyDraft);
    setNotice(true);
  }

  function saveFriend(updated: Friend) {
    setFriendList((current) => current.some(({ id }) => id === updated.id)
      ? current.map((friend) => friend.id === updated.id ? updated : friend)
      : [...current, updated]);
  }

  return (
    <FriendsContext.Provider value={friendList}>
      <Routes>
        <Route index element={<HomePage onStart={setDraft} profilePhoto={profile.photo} />} />
        <Route path="gifts/link" element={<LinkPage initialUrl={draft.sourceUrl} onStart={setDraft} />} />
        <Route path="gifts/new" element={<GiftPage draft={draft} onChange={updateDraft} onSave={saveGift} />} />
        <Route path="gifts/new/friends" element={<FriendPickerPage friendId={draft.friendId}
          onSelect={(friendId) => updateDraft({ friendId })} />} />
        <Route path="tournaments" element={<TournamentPage />} />
        <Route path="wishlist" element={<WishlistPage gifts={gifts} />} />
        <Route path="wishlist/:friendId" element={<RecipientWishlistPage gifts={gifts} />} />
        <Route path="wishlist/gifts/:giftId" element={<WishlistGiftPage gifts={gifts}
          onDelete={(id) => setGifts((current) => current.filter((gift) => gift.id !== id))} />} />
        <Route path="wishlist/gifts/:giftId/edit/*" element={<WishlistEditFlow gifts={gifts}
          onUpdate={(updated) => setGifts((current) => current.map((gift) => gift.id === updated.id ? updated : gift))} />} />
        <Route path="friends" element={<FriendsPage />} />
        <Route path="friends/new" element={<FriendEditorPage onSave={saveFriend} />} />
        <Route path="friends/:friendId" element={<FriendDetailPage
          onRemove={(id) => setFriendList((current) => current.map((friend) =>
            friend.id === id ? { ...friend, removed: true } : friend))} />} />
        <Route path="friends/:friendId/edit" element={<FriendEditorPage onSave={saveFriend} />} />
        <Route path="community" element={<TabPage title="커뮤니티"><p>커뮤니티 화면은 준비 중이에요.</p></TabPage>} />
        <Route path="profile" element={<ProfilePage profile={profile} notifications={notifications}
          onToggleNotifications={() => setNotifications((enabled) => !enabled)} />} />
        <Route path="profile/edit" element={<ProfileEditPage profile={profile} onSave={setProfile} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {notice && <Notification role="status">선물 후보를 등록했어요.</Notification>}
    </FriendsContext.Provider>
  );
}
