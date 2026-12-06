import { asset } from '../../styles';

export type Category = '친구' | '연인';

export type PollDraft = {
  choices: string[];
  multiple: boolean;
};

export type Poll = PollDraft & {
  counts: number[];
  participants: number;
  voted: number[];
};

export type CommentEntry = {
  id: string;
  author: string;
  avatar: string;
  date: string;
  text: string;
};

export type Comment = CommentEntry & { replies?: CommentEntry[] };

export type Post = {
  id: string;
  own?: boolean;
  category: Category;
  title: string;
  body: string;
  author: string;
  avatar: string;
  date: string;
  age: string;
  likes: number;
  liked: boolean;
  comments: Comment[];
  photos: string[];
  hot?: boolean;
  poll?: Poll;
};

export type PostDraft = Pick<Post, 'category' | 'title' | 'body' | 'photos'> & { poll?: PollDraft };

export const communityAsset = (name: string) => asset(`community/${name}.svg`);
export const postPath = (id: string) => `/community/posts/${id}`;
export const newDraft = (category: Category = '친구'): PostDraft => ({ category, title: '', body: '', photos: [] });

const defaults = {
  category: '친구' as Category,
  avatar: asset('home-jeongin.svg'),
  author: '눈송이',
  date: '11/17 11:28',
  liked: false,
  likes: 0,
  photos: [],
  comments: [],
};

export const initialPosts: Post[] = [
  {
    ...defaults,
    id: 'school',
    title: '친구가 학교쪽으로 놀러오는데',
    body: '간단한 선물 추천해줄 수 있을까\n먼데이피크닉은 닫았더라고...',
    age: '방금',
    hot: true,
    likes: 2,
  },
  {
    ...defaults,
    id: 'christmas',
    category: '연인',
    title: '11월말에 100일 12월에 크리스마스인데 선물 뭐가 좋을까?',
    body: '나 20후반 애인 30 초반인데,,\n선물을 100일도 하고 크리스마스 선물도 해야...',
    age: '방금',
    likes: 4,
    hot: true,
  },
  {
    ...defaults,
    id: 'birthday',
    title: '친구 생일선물 머가 좋을까',
    body: '다 친구 위시리스트에 있는거야\n\n1. 리락쿠마 디카\n후보중 친구가 젤 좋아할 거 같은데 예약판매인데다\n출고일이 12월임 친구생일은 내일이고....\n\n2. 캘시퍼 조명\n내 기준이긴 한데 뭔가 실용성 없어보여서 꺼려짐...\n막상 별로일거 같아서.. 만약 이거 준다면 케이크도\n같이 줄 듯?',
    age: '30분 전',
    hot: true,
    poll: {
      choices: ['리락쿠마 디카', '캘시퍼 조명'],
      counts: [4, 5],
      participants: 12,
      multiple: false,
      voted: [],
    },
    comments: [{
      id: 'first',
      author: '종강송',
      avatar: asset('home-sohee.svg'),
      date: '11/17 13:14',
      text: '나도 리락쿠마 좋아해서 위시에 담아두고 생일 한 달 지나서 받았는데 너무!!!!! 좋았어 ~~~~',
    }],
  },
  {
    ...defaults,
    id: 'anniversary',
    category: '연인',
    title: '기념일에 직접 만든 선물 어때?',
    body: '오래 간직할 수 있는 선물을 주고 싶어서 고민 중이야.',
    age: '1시간 전',
    hot: true,
    likes: 6,
  },
];

export function formatDate(now: Date) {
  return `${now.getMonth() + 1}/${now.getDate()} ${now.toTimeString().slice(0, 5)}`;
}

// Older locally saved posts still reference the circular bitmap assets.
export function communityAvatar(source: string) {
  if (source === asset('community/author.png')) return asset('home-jeongin.svg');
  if (source === asset('community/commenter.png')) return asset('home-sohee.svg');
  if (source === asset('profile.png')) return asset('home-profile.svg');
  return source;
}

export function commentTotal(post: Post) {
  return post.comments.reduce((total, comment) => total + 1 + (comment.replies?.length ?? 0), 0);
}
