import { useState } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import type { GiftDraft } from '../../mock';
import { FriendPickerPage } from '../FriendPickerPage';
import { GiftPage } from '../GiftPage';
import { giftPath, type WishlistGift } from './data';

function Editor({ gift, onUpdate }: {
  gift: WishlistGift;
  onUpdate: (gift: WishlistGift) => void;
}) {
  const { search } = useLocation();
  const [draft, setDraft] = useState<GiftDraft>(gift);
  const detailPath = giftPath(gift.id) + search;
  const editPath = giftPath(gift.id) + '/edit';

  const updateDraft = (patch: Partial<GiftDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  return (
    <Routes>
      <Route index element={<GiftPage
        draft={draft}
        onChange={updateDraft}
        onSave={() => onUpdate({ ...draft, id: gift.id, name: draft.name.trim() })}
        returnTo={detailPath}
        friendPickerPath={editPath + '/friends' + search}
        editing
      />} />
      <Route path="friends" element={<FriendPickerPage
        friendId={draft.friendId}
        onSelect={(friendId) => updateDraft({ friendId })}
        returnTo={editPath + search}
        includeSelf
      />} />
      <Route path="*" element={<Navigate to={detailPath} replace />} />
    </Routes>
  );
}

export function WishlistEditFlow({ gifts, onUpdate }: {
  gifts: WishlistGift[];
  onUpdate: (gift: WishlistGift) => void;
}) {
  const { giftId } = useParams();
  const gift = gifts.find(({ id }) => id === giftId);
  if (!gift) return <Navigate to="/wishlist" replace />;
  return <Editor key={gift.id} gift={gift} onUpdate={onUpdate} />;
}
