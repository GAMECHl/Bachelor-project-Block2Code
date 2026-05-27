import { useLayoutEffect, useState } from 'react';

export function useLeaderboardMePin({ open, meRowElement, scrollContainerRef, resetKey = 0 }) {
  const [meInView, setMeInView] = useState(undefined);

  useLayoutEffect(() => {
    if (!open) {
      setMeInView(undefined);
      return;
    }
    const scrollRoot = scrollContainerRef?.current;
    if (!meRowElement || !scrollRoot) {
      setMeInView(undefined);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => setMeInView(e.isIntersecting),
      { root: scrollRoot, threshold: 0, rootMargin: '0px' },
    );
    io.observe(meRowElement);
    return () => io.disconnect();
  }, [open, meRowElement, scrollContainerRef, resetKey]);

  const showPinnedBar = meInView === false;
  return { showPinnedBar };
}
