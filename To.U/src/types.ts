export interface Friend {
  id: string;
  name: string;
  avatar: string;
}

export interface UpcomingBirthday {
  friend: Friend;
  /** "MM/DD" */
  date: string;
  dDay: number;
}

export interface Tournament {
  id: string;
  friendName: string;
  /** 같은 친구의 토너먼트가 여러 개일 때 회차 */
  round?: number;
  status: 'ongoing' | 'done';
  thumbnail: string;
}

export interface ProductInfo {
  name: string;
  price: number;
  brand: string;
}

export interface GiftInput extends ProductInfo {
  friendId: string;
  memo: string;
  images: string[];
}

/** 등록 화면으로 넘겨주는 초기값 */
export interface GiftDraftState {
  images?: string[];
  product?: ProductInfo;
  /** 사진 등록: AI 분석에 넘길 원본 */
  photo?: File;
}
