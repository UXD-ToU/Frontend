import { figma } from '../assets/figma';
import type { Friend, ProductInfo, Tournament, UpcomingBirthday } from '../types';

// 배열 순서 = 친구 선택 화면 순서
export const friends: Friend[] = [
  { id: 'sohee', name: '소희', avatar: figma.avatarSohee },
  { id: 'jeongin', name: '정인', avatar: figma.avatarJeongin },
  { id: 'yujin', name: '유진', avatar: figma.avatarYujin },
  { id: 'eunsu', name: '은수', avatar: figma.avatarEunsu },
  { id: 'jimin', name: '지민', avatar: figma.avatarJimin },
  { id: 'jiho', name: '지호', avatar: figma.avatarJiho },
];

const friend = (id: string) => friends.find((f) => f.id === id)!;

export const nextBirthday: UpcomingBirthday = { friend: friend('yujin'), date: '11/24', dDay: 3 };

export const upcomingBirthdays: UpcomingBirthday[] = [
  { friend: friend('jiho'), date: '12/12', dDay: 21 },
  { friend: friend('jeongin'), date: '12/19', dDay: 28 },
  { friend: friend('sohee'), date: '12/26', dDay: 35 },
  { friend: friend('jimin'), date: '12/28', dDay: 37 },
];

export const tournaments: Tournament[] = [
  { id: 't1', friendName: '유진', round: 2, status: 'ongoing', thumbnail: figma.tournamentYujinOngoing },
  { id: 't2', friendName: '유진', status: 'done', thumbnail: figma.tournamentYujinDone },
  { id: 't3', friendName: '지호', status: 'done', thumbnail: figma.tournamentJiho },
  { id: 't4', friendName: '정인', status: 'done', thumbnail: figma.tournamentJeongin },
];

export const analyzedProduct: ProductInfo = {
  name: 'LIVE 2025 MD MP3 PLAYER SET',
  price: 98000,
  brand: 'SM TOWN',
};
