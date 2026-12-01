/** Use the platform share sheet when available, with clipboard support on desktop. */
export async function shareLink(url: string, title: string, copyOnly = false) {
  if (!copyOnly && navigator.share) {
    try {
      await navigator.share({ title, url });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
      if (!(error instanceof DOMException && error.name === 'NotAllowedError')) throw error;
    }
  }
  if (!navigator.clipboard) return 'unavailable';
  await navigator.clipboard.writeText(url);
  return 'copied';
}
