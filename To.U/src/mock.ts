export type Friend = {
  id: string;
  name: string;
  birthday: string;
  relation: string;
  photo: string;
  removed?: boolean;
};

export const friends: Friend[] = [
  { id: 'sohee', name: '소희', birthday: '2000-12-26', relation: '', photo: '' },
  { id: 'jeongin', name: '정인', birthday: '2000-02-25', relation: '친한 친구, 알바', photo: '' },
  { id: 'yujin', name: '유진', birthday: '2000-11-24', relation: '', photo: '' },
  { id: 'eunsu', name: '은수', birthday: '2000-12-27', relation: '', photo: '' },
  { id: 'jimin', name: '지민', birthday: '2000-12-28', relation: '', photo: '' },
];

export const tournaments = [
  { id: 'pink', title: '유진을 위한', count: 2, ongoing: true },
  { id: 'gray', title: '유진을 위한', ongoing: false, winner: 'Button Neck Fleece Pullover' },
  { id: 'bag', title: '정인을 위한', ongoing: false, winner: '핑크 숄더백' },
];

export type GiftDraft = {
  name: string;
  friendId: string;
  price: string;
  brand: string;
  memo: string;
  gifted?: boolean;
  images: string[];
  sourceUrl: string;
};

export const emptyDraft: GiftDraft = {
  name: '', friendId: '', price: '', brand: '', memo: '', gifted: false, images: [], sourceUrl: '',
};

