import { Navigate, Route, Routes } from 'react-router-dom';
import AppFrame from './components/AppFrame';
import ComingSoonPage from './pages/ComingSoonPage';
import FriendPickerPage from './pages/FriendPickerPage';
import GiftRegisterPage from './pages/GiftRegisterPage';
import HomePage from './pages/HomePage';
import LinkInputPage from './pages/LinkInputPage';
import TournamentListPage from './pages/TournamentListPage';

export default function App() {
  return (
    <AppFrame>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/gifts/link" element={<LinkInputPage />} />
        <Route path="/gifts/new" element={<GiftRegisterPage />}>
          <Route path="friends" element={<FriendPickerPage />} />
        </Route>
        <Route path="/tournaments" element={<TournamentListPage />} />
        <Route path="/wishlist" element={<ComingSoonPage title="위시리스트" />} />
        <Route path="/friends" element={<ComingSoonPage title="친구" />} />
        <Route path="/community" element={<ComingSoonPage title="커뮤니티" />} />
        <Route path="/my" element={<ComingSoonPage title="마이페이지" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppFrame>
  );
}
