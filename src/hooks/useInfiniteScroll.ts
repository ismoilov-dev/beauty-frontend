import { useEffect, useRef } from "react";

export function useInfiniteScroll(hasNext: boolean | undefined, fetching: boolean, next: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !hasNext) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !fetching) next(); }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasNext, fetching, next]);
  return ref;
}
