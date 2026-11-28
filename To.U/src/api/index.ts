/**
 * 목(mock) API. 백엔드 연동 단계에서는 함수 내부만 fetch 로 교체합니다.
 * 화면 컴포넌트는 mockData 를 직접 import 하지 않습니다.
 */
import type { GiftInput, ProductInfo } from '../types';
import { analyzedProduct, friends, nextBirthday, tournaments, upcomingBirthdays } from './mockData';

const delay = <T>(value: T, ms = 0) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

export const getHome = () =>
  delay({ nextBirthday, upcomingBirthdays, recentTournaments: tournaments.slice(0, 2) });

export const getFriends = () => delay(friends);

export const getTournaments = () => delay(tournaments);

/** AI(Grok) 상품 정보 분석 자리 */
export const analyzeLink = (_url: string): Promise<ProductInfo> => delay(analyzedProduct, 1200);
export const analyzePhoto = (_photo: File): Promise<ProductInfo> => delay(analyzedProduct, 1200);

export const createGift = (_gift: GiftInput) => delay({ ok: true }, 300);
