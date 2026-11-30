"use client";

import { useEffect, useRef } from "react";
import { AchievementId, unlock } from "@/utils/game";

/** Unlocks an achievement the first time this marker scrolls into view. */
export default function Unlock({ id }: { id: AchievementId }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      unlock(id);
      observer.disconnect();
    }, { threshold: 1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [id]);
  return <span ref={ref} className="unlock-marker" aria-hidden="true" />;
}
