export type Friend = {
  id: string;
  name: string;
  birthday: string;
  days?: number;
  upcoming?: boolean;
  relation: string;
  photo: string;
  removed?: boolean;
};

export const friends: Friend[] = [
  { id: 'sohee', name: '소희', birthday: '2000-12-26', days: 35, upcoming: true, relation: '', photo: '' },
  { id: 'jeongin', name: '정인', birthday: '2000-02-25', days: 28, upcoming: true, relation: '친한 친구, 알바', photo: '' },
  { id: 'yujin', name: '유진', birthday: '2000-11-24', days: 3, relation: '', photo: '' },
  { id: 'eunsu', name: '은수', birthday: '2000-12-27', days: 36, relation: '', photo: '' },
  { id: 'jimin', name: '지민', birthday: '2000-12-28', days: 37, upcoming: true, relation: '', photo: '' },
  { id: 'jiho', name: '지호', birthday: '2000-12-12', days: 21, upcoming: true, relation: '', photo: '' },
];

export const tournaments = [
  { id: 'pink', title: '유진을 위한', count: 2, ongoing: true },
  { id: 'gray', title: '유진을 위한', ongoing: false },
  { id: 'knit', title: '지호를 위한', ongoing: false },
  { id: 'bag', title: '정인을 위한', ongoing: false },
];

export type GiftDraft = {
  name: string;
  friendId: string;
  price: string;
  brand: string;
  memo: string;
  images: string[];
  sourceUrl: string;
};

export const emptyDraft: GiftDraft = {
  name: '', friendId: '', price: '', brand: '', memo: '', images: [], sourceUrl: '',
};

export async function analyzeGift(input: { url: string } | { photos: string[] }): Promise<GiftDraft> {
  const photos = 'photos' in input ? input.photos : ['/figma/gift.png'];
  return {
    ...emptyDraft,
    name: '미스 디올 오 드 퍼퓸',
    price: '159000',
    brand: '디올',
    images: photos,
    sourceUrl: 'url' in input ? input.url : '',
  };
}
