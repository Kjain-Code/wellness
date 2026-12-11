"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts heavy children (WebGL) only once they come near the viewport,
 * and reports whether they are currently visible so render loops can pause.
 */
export function InView({
  children,
  className,
  rootMargin = "300px",
}: {
  children: (visible: boolean) => React.ReactNode;
  className?: string;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className}>
      {mounted ? children(visible) : null}
    </div>
  );
}
