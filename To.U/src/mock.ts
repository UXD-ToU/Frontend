export const friends = [
  { id: 'sohee', name: '소희', days: 35, upcoming: true },
  { id: 'jeongin', name: '정인', days: 28, upcoming: true },
  { id: 'yujin', name: '유진', days: 3 },
  { id: 'eunsu', name: '은수', days: 36 },
  { id: 'jimin', name: '지민', days: 37, upcoming: true },
  { id: 'jiho', name: '지호', days: 21, upcoming: true },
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
