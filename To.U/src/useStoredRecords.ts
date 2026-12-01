import { useEffect, useRef, useState } from 'react';
import { useToast } from './components/Feedback';

/** Persist committed records only; keep unsaved form drafts in memory. */
export function useStoredRecords<T>(key: string, initial: T[]) {
  const notify = useToast();
  const [records, setRecords] = useState<T[]>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed as T[] : initial;
    } catch {
      return initial;
    }
  });
  const previous = useRef(records);
  const warned = useRef(false);

  useEffect(() => {
    // Do not overwrite stored data merely by opening the app.
    if (previous.current === records) return;
    previous.current = records;
    try {
      window.localStorage.setItem(key, JSON.stringify(records));
      warned.current = false;
    } catch {
      if (!warned.current) {
        warned.current = true;
        notify('기기 저장 공간이 부족하거나 저장이 차단되었어요. 이번 변경은 새로고침하면 사라질 수 있어요.', 'alert');
      }
    }
  }, [key, records, notify]);

  return [records, setRecords] as const;
}
