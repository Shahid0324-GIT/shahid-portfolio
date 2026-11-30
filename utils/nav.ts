import type { BurstKind } from "@/components/offclock/Burst";

// Lets code outside the hobby section, such as the guide bot, open one of its tabs.
export const TAB_EVENT = "shahid:tab";
let pending: BurstKind | null = null;

export function openTab(tab: BurstKind) {
  pending = tab;
  window.dispatchEvent(new CustomEvent<BurstKind>(TAB_EVENT, { detail: tab }));
}

/** The tab asked for before the hobby section was on screen, if any. */
export const pendingTab = () => pending;
export const clearPendingTab = () => { pending = null; };

/** Scrolls to a section on this page. Returns false if it is not on this page. */
export function jumpTo(id: string) {
  if (!document.getElementById(id)) return false;
  // Clicking a real anchor lets the smooth scroller handle it.
  const link = Object.assign(document.createElement("a"), { href: "#" + id, hidden: true });
  document.body.append(link);
  link.click();
  link.remove();
  return true;
}
