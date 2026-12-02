import { createContext, useContext } from 'react';
import { friends, type Friend } from '../../mock';
import { asset } from '../../styles';

export const FriendsContext = createContext(friends);

export function useFriends() {
  return useContext(FriendsContext);
}

const ribbonAvatars = new Set(['sohee', 'jeongin', 'yujin', 'eunsu', 'jimin']);

export function friendAvatar({ id, photo }: Pick<Friend, 'id' | 'photo'>) {
  if (photo) return photo;
  return asset(ribbonAvatars.has(id) ? `home-${id}.svg` : 'profile-placeholder.png');
}
