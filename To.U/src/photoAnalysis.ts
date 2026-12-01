import type { GiftDraft } from './mock';

const maxPhotoBytes = 3_000_000;
const photoTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

type PhotoAnalysis = Pick<GiftDraft, 'name' | 'brand' | 'price'>;

export async function analyzePhoto(photo: File, signal?: AbortSignal): Promise<PhotoAnalysis> {
  if (!photoTypes.has(photo.type) || photo.size === 0 || photo.size > maxPhotoBytes) {
    throw new Error('사진 분석은 3MB 이하의 JPEG, PNG, WebP 파일을 지원해요. 정보는 직접 입력할 수 있어요.');
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim()
    || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
  if (!apiBase) {
    throw new Error('사진 분석 서버가 연결되지 않았어요. 상품 정보를 직접 입력해 주세요.');
  }

  const body = new FormData();
  body.append('image', photo);
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) abort();
  const timeout = window.setTimeout(abort, 45_000);

  try {
    const response = await fetch(`${apiBase.replace(/\/+$/, '')}/api/v1/gifts/analyze`, {
      method: 'POST', body, signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(typeof result?.message === 'string'
        ? result.message : '사진 분석에 실패했어요. 상품 정보를 직접 입력해 주세요.');
    }

    if (!result || typeof result !== 'object' || Array.isArray(result)) {
      throw new Error('사진 분석 결과를 확인하지 못했어요. 상품 정보를 직접 입력해 주세요.');
    }
    return {
      name: typeof result?.name === 'string' ? result.name.trim() : '',
      brand: typeof result?.brand === 'string' ? result.brand.trim() : '',
      price: Number.isSafeInteger(result?.price) && result.price >= 0 ? String(result.price) : '',
    };
  } catch (error) {
    if (controller.signal.aborted || error instanceof TypeError || error instanceof SyntaxError) {
      throw new Error('사진 분석 서버에서 응답을 받지 못했어요. 상품 정보를 직접 입력해 주세요.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}
