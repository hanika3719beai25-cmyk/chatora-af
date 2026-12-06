import { useCallback, useEffect, useRef, useState } from 'react';

// "Load more" + infinite scroll. Attach `sentinelRef` to an element after the list;
// when it scrolls into view the next page is revealed. Without IntersectionObserver
// (old browsers, tests) the "Load more" button still works.
export default function useInfiniteList(items, pageSize = 12) {
  const [limit, setLimit] = useState(pageSize);
  const sentinelRef = useRef(null);

  // A new list (new filter / sort) starts again from the first page.
  useEffect(() => setLimit(pageSize), [items, pageSize]);

  const hasMore = limit < items.length;
  const loadMore = useCallback(() => setLimit((l) => l + pageSize), [pageSize]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), { rootMargin: '200px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore, limit]);

  return { visible: items.slice(0, limit), hasMore, loadMore, sentinelRef, total: items.length };
}
