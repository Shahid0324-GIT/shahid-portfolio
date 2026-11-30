import type { PointerEvent } from "react";

/** Tilts a card toward the mouse and moves its shine. Styled by `.holo`. */
export function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget, box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
  card.style.setProperty("--rx", `${(.5 - y) * 18}deg`);
  card.style.setProperty("--ry", `${(x - .5) * 18}deg`);
  card.style.setProperty("--mx", `${x * 100}%`);
  card.style.setProperty("--my", `${y * 100}%`);
}

export function untilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}
