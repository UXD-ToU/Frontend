import { emptyDraft, type GiftDraft } from './mock';

export async function analyzeGift({ url, signal }: { url: string; signal?: AbortSignal }): Promise<GiftDraft> {
  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim()
    || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
  if (!apiBase) throw new Error('상품 분석 서버가 연결되지 않았어요. 직접 입력해 주세요.');

  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) abort();
  const timeout = window.setTimeout(abort, 75_000);
  try {
    const response = await fetch(`${apiBase.replace(/\/+$/, '')}/api/v1/gifts/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 404) throw new Error('상품 분석 서버의 주소를 확인해 주세요. 상품 정보는 직접 입력할 수 있어요.');
      throw new Error(typeof result?.message === 'string'
        ? result.message : '상품 분석에 실패했어요. 직접 입력해 주세요.');
    }
    if (!result || typeof result !== 'object' || Array.isArray(result)) {
      throw new Error('상품 분석 결과를 확인하지 못했어요. 직접 입력해 주세요.');
    }
    const images: string[] = [];
    const candidates: unknown[] = [
      ...(Array.isArray(result.imageUrls) ? result.imageUrls : []),
      result.imageUrl,
    ];
    for (const candidate of candidates) {
      if (typeof candidate !== 'string') continue;
      try {
        const parsed = new URL(candidate);
        if ((parsed.protocol === 'https:' || parsed.protocol === 'http:')
          && !parsed.username && !parsed.password && !images.includes(parsed.href)) {
          images.push(parsed.href);
        }
      } catch { /* Invalid image URLs must not prevent manual registration. */ }
      if (images.length === 5) break;
    }
    return {
      ...emptyDraft,
      sourceUrl: url,
      name: typeof result.name === 'string' ? result.name.trim() : '',
      brand: typeof result.brand === 'string' ? result.brand.trim() : '',
      price: Number.isSafeInteger(result.price) && result.price >= 0 ? String(result.price) : '',
      images,
    };
  } catch (error) {
    if (controller.signal.aborted || error instanceof TypeError || error instanceof SyntaxError) {
      throw new Error('상품 분석 서버에서 응답을 받지 못했어요. 직접 입력해 주세요.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}
