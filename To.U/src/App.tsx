import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from './components/MobileLayout';
import { PageHeader } from './components/PageHeader';
import { TournamentGrid } from './components/TournamentGrid';
import { emptyDraft, friends, type GiftDraft } from './mock';
import { FriendPickerPage } from './pages/FriendPickerPage';
import { GiftPage } from './pages/GiftPage';
import { HomePage } from './pages/HomePage';
import { LinkPage } from './pages/LinkPage';
import { ProfilePage, type Profile } from './pages/ProfilePage';
import { ProfileEditPage } from './pages/ProfileEditPage';

const Section = styled.section`
  margin-top: 38px;

  > p { margin-bottom: 16px; }
  a { color: #a63054; }
`;

const GiftList = styled.ul`
  margin-bottom: 16px;
  li { padding: 12px 0; border-bottom: 1px solid var(--line); }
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
  const { pathname } = useLocation();
  const [draft, setDraft] = useState<GiftDraft>(emptyDraft);
  const [gifts, setGifts] = useState<Array<GiftDraft & { id: string }>>([]);
  const [profile, setProfile] = useState<Profile>({ name: '', nickname: '', birthday: '', photo: '' });
  const [notifications, setNotifications] = useState(true);
  const [notice, setNotice] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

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

  return (
    <>
      <Routes>
        <Route index element={<HomePage onStart={setDraft} profilePhoto={profile.photo} />} />
        <Route path="gifts/link" element={<LinkPage initialUrl={draft.sourceUrl} onStart={setDraft} />} />
        <Route path="gifts/new" element={<GiftPage draft={draft} onChange={updateDraft} onSave={saveGift} />} />
        <Route path="gifts/new/friends" element={<FriendPickerPage friendId={draft.friendId}
          onSelect={(friendId) => updateDraft({ friendId })} />} />
        <Route path="tournaments" element={<TournamentPage />} />
        <Route path="wishlist" element={<TabPage title="위시리스트">
          {gifts.length === 0 ? <p>등록한 선물 후보가 없어요.</p> : (
            <GiftList>{gifts.map(({ id, name, friendId, price }) => (
              <li key={id}><strong>{name}</strong><p>
                {friends.find((friend) => friend.id === friendId)?.name} · {Number(price).toLocaleString('ko-KR')}원
              </p></li>
            ))}</GiftList>
          )}
          <Link to="/">선물 후보 등록하러 가기</Link>
        </TabPage>} />
        <Route path="friends" element={<TabPage title="친구"><p>친구 화면은 준비 중이에요.</p></TabPage>} />
        <Route path="community" element={<TabPage title="커뮤니티"><p>커뮤니티 화면은 준비 중이에요.</p></TabPage>} />
        <Route path="profile" element={<ProfilePage profile={profile} notifications={notifications}
          onToggleNotifications={() => setNotifications((enabled) => !enabled)} />} />
        <Route path="profile/edit" element={<ProfileEditPage profile={profile} onSave={setProfile} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {notice && <Notification role="status">선물 후보를 등록했어요.</Notification>}
    </>
  );
}
