import { emptyDraft, friends, type GiftDraft } from '../../mock';
import { asset } from '../../styles';

export type WishlistGift = GiftDraft & { id: string };

export const wishlistRecipients = [
  { id: 'tou', name: 'To.U' },
  ...friends,
];

const displayedRecipients = ['tou', 'sohee', 'jeongin', 'yujin', 'eunsu', 'jimin'];

export const newWishlistRecipients = wishlistRecipients.filter(({ id }) => displayedRecipients.includes(id));

export const wishlistAsset = (name: string) => asset(`wishlist/${name}`);
export const wishlistPath = (friendId: string) => `/wishlist/${friendId}`;
export const giftPath = (id: string) => `/wishlist/gifts/${id}`;

const catalog = {
  fleece: { name: 'Button Neck Fleece Pullover', price: '37000' },
  mp3: {
    name: 'LIVE 2025 MD MP3 PLAYER SET',
    price: '98000',
    brand: 'SM TOWN',
    memo: '유진이가 중고라도 갖고 싶다고 함',
  },
  lip: { name: 'athé 미니 립글로이밤 세트', price: '37000', brand: 'athé' },
  scarf: { name: 'Galaxy Scarf Grey', price: '31000' },
  kitty: { name: 'Baby Pink Kitty Airpod Case', price: '10000' },
  socks: { name: 'Color Block Striped Socks', price: '12600' },
};

const collections: Record<string, Array<keyof typeof catalog>> = {
  tou: ['scarf', 'kitty', 'socks'],
  sohee: ['lip', 'scarf', 'kitty'],
  jeongin: ['kitty', 'lip', 'socks'],
  yujin: ['fleece', 'mp3', 'lip'],
  eunsu: ['scarf', 'fleece', 'socks'],
  jimin: ['socks', 'scarf', 'kitty'],
};

export const initialWishlistGifts: WishlistGift[] = Object.entries(collections).flatMap(([friendId, keys]) =>
  keys.map((key) => ({
    ...emptyDraft,
    ...catalog[key],
    id: `${friendId}-${key}`,
    friendId,
    images: [wishlistAsset(`${key}.jpg`)],
  })),
);
