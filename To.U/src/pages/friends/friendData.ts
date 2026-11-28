import { createContext, useContext } from 'react';
import { friends, type Friend } from '../../mock';
import { asset } from '../../styles';

export const FriendsContext = createContext(friends);

export function useFriends() {
  return useContext(FriendsContext);
}

const avatarNames: Record<string, string> = {
  sohee: 'friend-sohee',
  jeongin: 'friend-jeongin',
  yujin: 'yujin',
  eunsu: 'eunsu',
  jimin: 'friend-jimin',
  jiho: 'friend-jiho',
};

export function friendAvatar(friend: Pick<Friend, 'id' | 'photo'>, large = false) {
  if (friend.photo) return friend.photo;
  if (large && friend.id === 'jeongin') return asset('friend-jeongin-large.png');
  return asset(`${avatarNames[friend.id] || 'profile-placeholder'}.png`);
}
