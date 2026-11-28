import { useEffect, useState } from 'react';

/** 마운트 시 한 번 불러오는 최소 조회 훅. fetcher 는 모듈 레벨 함수를 넘깁니다. */
export function useQuery<T>(fetcher: () => Promise<T>): T | undefined {
  const [data, setData] = useState<T>();

  useEffect(() => {
    let alive = true;
    fetcher().then((result) => alive && setData(result));
    return () => {
      alive = false;
    };
  }, [fetcher]);

  return data;
}
