import type { WishlistGift } from '../wishlist/data';

export type Candidate = { id: string; name: string; image: string; price: string };
export type Tournament = { id: string; candidates: Candidate[]; winnerId: string | null };
export type CreatedTournament = {
  id: string;
  recipientId: string;
  recipientName: string;
  thumbnail: string;
  count: number;
  completed?: boolean;
  winnerImage?: string;
};

const base = import.meta.env.VITE_API_BASE_URL?.trim()
  || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');

async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  if (!base) throw new Error('토너먼트 서버가 연결되지 않았어요.');
  const response = await fetch(`${base.replace(/\/+$/, '')}/api/v1/tournaments${path}`, {
    signal, cache: 'no-store',
    ...(body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }),
  });
  if (!response.ok) {
    if (response.status === 404 && path === '') throw new Error('토너먼트 생성 서버가 아직 연결되지 않았어요. 잠시 후 다시 시도해 주세요.');
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.detail === 'string' ? error.detail : '토너먼트를 불러오지 못했어요. 다시 시도해 주세요.');
  }
  return response.json() as Promise<T>;
}

export async function shareableImage(source: string) {
  if (!source) return '';
  if (!source.startsWith('data:')) return new URL(source, window.location.origin).href;

  const image = new Image();
  image.src = source;
  await image.decode();
  const scale = Math.min(1, 384 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', .82);
}

export async function createTournament(gifts: WishlistGift[]) {
  const candidates = await Promise.all(gifts.map(async ({ id, name, images, price }) => ({
    id, name, image: await shareableImage(images[0]), price,
  })));
  return request<Tournament>('', { candidates });
}

export const getTournament = (id: string, signal?: AbortSignal) =>
  request<Tournament>(`/${encodeURIComponent(id)}`, undefined, signal);

export const getTournamentStatus = (id: string, signal?: AbortSignal) =>
  request<Pick<Tournament, 'winnerId'>>(`/${encodeURIComponent(id)}/status`, undefined, signal);

export const finishTournament = (id: string, choices: string[]) =>
  request<{ winnerId: string; firstWinnerId: string }>(`/${encodeURIComponent(id)}/finish`, { choices });

export const playPath = (id: string) => `/tournaments/play/${id}`;
export const createdPath = (id: string) => `/tournaments/shared/${id}`;
export const resultPath = (id: string) => `/tournaments/result/${id}`;
