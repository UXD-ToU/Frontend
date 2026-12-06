import type { Profile } from '../ProfilePage';
import type { Post, PostDraft } from './data';
import { asset } from '../../styles';

const url = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const base = (import.meta.env.VITE_API_BASE_URL?.trim() || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')).replace(/\/+$/, '');
const storageKey = 'tou:community:session:v1';
type Session = { access_token: string; refresh_token: string; expires_at?: number; expires_in?: number; user: { id: string } };
let pending: Promise<Session> | undefined;

async function authenticate(): Promise<Session> {
  if (!url || !key || !base) throw new Error('커뮤니티 서버 설정을 확인해 주세요.');
  const raw = localStorage.getItem(storageKey);
  const previous = raw ? JSON.parse(raw) as Session : undefined;
  if (previous?.access_token && (previous.expires_at ?? 0) > Date.now()/1000 + 60) return previous;
  const endpoint = previous?.refresh_token ? '/token?grant_type=refresh_token' : '/signup';
  const res = await fetch(url + '/auth/v1' + endpoint, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify(previous?.refresh_token ? { refresh_token: previous.refresh_token } : { data: {} }),
  });
  if (!res.ok) throw new Error('사용자 인증을 완료하지 못했어요. 다시 시도해 주세요.');
  const session = await res.json() as Session;
  if (!session.access_token || !session.refresh_token || !session.user?.id) throw new Error('인증 응답을 확인하지 못했어요.');
  session.expires_at = session.expires_at ?? Math.floor(Date.now()/1000) + (session.expires_in ?? 3600);
  localStorage.setItem(storageKey, JSON.stringify(session));
  return session;
}
function session(): Promise<Session> {
  if (pending) return pending;
  const task: Promise<Session> = navigator.locks
    ? navigator.locks.request(storageKey, authenticate).then(value => value)
    : authenticate();
  const tracked = task.finally(() => { pending = undefined; });
  pending = tracked;
  return tracked;
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  const auth = await session();
  const response = await fetch(base + '/api/v1/community' + path, {
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + auth.access_token, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.detail === 'string' ? error.detail : '커뮤니티 요청을 완료하지 못했어요. 다시 시도해 주세요.');
  }
  return response.json() as Promise<T>;
}

async function upload(source: string, bucket: 'avatars' | 'community-images') {
  if (!source || !source.startsWith('data:')) return source;
  const auth = await session();
  const image = new Image();
  image.src = source;
  await image.decode();
  const scale = Math.min(1, (bucket === 'avatars' ? 640 : 1200) / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('사진을 처리하지 못했어요.');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const limit = bucket === 'avatars' ? 490000 : 990000;
  let blob: Blob | null = null;
  for (const quality of [.85, .65, .45, .25]) {
    blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
    if (blob && blob.size <= limit) break;
  }
  if (!blob || blob.size > limit || !['image/webp','image/png','image/jpeg'].includes(blob.type)) throw new Error('사진 용량을 줄여 다시 선택해 주세요.');
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const path = bucket + '/' + auth.user.id + '/' + crypto.randomUUID() + '.' + ext;
  const res = await fetch(url + '/storage/v1/object/' + path, {
    method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + auth.access_token, 'Content-Type': blob.type }, body: blob,
  });
  if (!res.ok) throw new Error('사진을 업로드하지 못했어요.');
  return url + '/storage/v1/object/public/' + path;
}

export const getProfile = () => request<Profile | null>('/profile');
export async function saveProfile(profile: Profile) {
  return request<Profile>('/profile', { ...profile, photo: await upload(profile.photo, 'avatars') });
}
export async function getPosts() {
  const rows = await request<Post[]>('/posts');
  return rows.map(p => ({ ...p, avatar: p.avatar || asset('home-profile.svg'), poll: p.poll ?? undefined,
    comments: p.comments.map(c => ({...c, avatar: c.avatar || asset('home-profile.svg'),
      replies: c.replies?.map(r => ({...r, avatar: r.avatar || asset('home-profile.svg')})) })) }));
}
async function postBody(draft: PostDraft) {
  return { ...draft, photos: await Promise.all(draft.photos.map(p => upload(p, 'community-images'))) };
}
export async function createPost(draft: PostDraft) { return request<{id:string}>('/posts', await postBody(draft)); }
export async function editPost(id: string, draft: PostDraft) { return request('/posts/' + id + '/edit', await postBody(draft)); }
export const deletePost = (id:string) => request('/posts/' + id + '/delete', {});
export const likePost = (id:string, liked:boolean) => request('/posts/' + id + '/like', {liked});
export const addComment = (id:string, text:string, parentId?:string) => request('/posts/' + id + '/comment', {text,parentId});
export const votePost = (id:string, choices:number[]) => request('/posts/' + id + '/vote', {choices});
