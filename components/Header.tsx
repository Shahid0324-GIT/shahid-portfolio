"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, X, ArrowUpRight, ArrowLeft, Download, ScrollText } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { SOCIALS } from "@/utils/constants";
import ParticleLabel from "@/components/ParticleLabel";

type Item = { label: string; id: string; native?: string };

const portfolioNavigation: Item[] = [
  { label: "About", id: "about", native: "紹介" },
  { label: "Work", id: "projects", native: "作品" },
  { label: "Off hours", id: "offclock", native: "趣味" },
  { label: "Experience", id: "experience", native: "経歴" },
  { label: "Contact", id: "contact", native: "連絡" },
];
const resumeNavigation: Item[] = [
  { label: "Overview", id: "summary" },
  { label: "Experience", id: "experience" },
  { label: "Stack", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Contact", id: "contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [hovered, setHovered] = useState("");
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const isResume = pathname === "/resume";
  const navigation = isResume ? resumeNavigation : portfolioNavigation;
  const sectionPath = isResume ? "/resume#" : "/#";
  const menuRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
      if (event.key !== "Tab") return;
      const targets = menuRef.current?.querySelectorAll<HTMLElement>("a[href], button");
      if (!targets?.length) return;
      const first = targets[0], last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const onResize = () => { if (innerWidth > 960) setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      let current = "";
      if (pathname === "/" || isResume) {
        navigation.forEach(({ id }) => {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= innerHeight * .3) current = id;
        });
        // The last section may be too short to reach the line above.
        if (current && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = navigation[navigation.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [pathname, isResume, navigation]);

  const brand = <Link href="/" className="wordmark" aria-label="Shahid home" onClick={() => setOpen(false)}>
    {!isResume && <Image className="brand-mark" src="/logo.svg" alt="" width={36} height={36} unoptimized />}<span>shahid<b>.</b></span>
  </Link>;
  // In the portfolio a marker slides to whichever item is hovered or in view.
  const marked = hovered || active;

  return <header className={"site-header " + (isResume ? "is-resume" : "is-save")}>
    <div className="nav-bar">
      <div className="nav-brand">{brand}{isResume && <span className="nav-crumb">resume</span>}</div>
      <nav className="desktop-nav" aria-label="Main navigation" onPointerLeave={() => setHovered("")}>{navigation.map(({ label, id, native }) =>
        <Link key={id} href={sectionPath + id} aria-current={active === id ? "location" : undefined} data-marked={!isResume && marked === id ? "true" : undefined} onPointerEnter={() => setHovered(id)}>
          {!isResume && marked === id && <motion.span className="nav-marker" layoutId="nav-marker" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }} />}
          <span className="nav-label">{label}{native && <small lang="ja" aria-hidden="true">{native}</small>}</span>
        </Link>)}
      </nav>
      <div className="header-actions">
        {isResume ? <>
          <Link className="nav-button ghost" href="/" aria-label="Back to the full portfolio"><ArrowLeft size={14} /><span>Portfolio</span></Link>
          <a className="nav-button solid" href={SOCIALS.resumePdf} target="_blank" rel="noopener noreferrer" aria-label="Open PDF resume"><Download size={14} /><span>PDF</span></a>
        </> : <Link className="nav-button" href="/resume" data-sfx aria-label="Open the resume view"><ScrollText size={15} /><span>Resume</span></Link>}
        <ThemeToggle />
        <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    {open && createPortal(<div id="mobile-nav" className="mobile-menu-overlay" ref={menuRef} role="dialog" aria-modal="true" aria-label="Mobile navigation" data-lenis-prevent>
      <div className="mobile-menu-top">{brand}<button ref={closeRef} className="mobile-menu-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={24} /></button></div>
      <nav className="mobile-menu-links" aria-label="Mobile sections">{navigation.map(({ label, id, native }, index) => <Link key={id} href={sectionPath + id} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}><span className="mobile-menu-number">{native ?? "0" + (index + 1)}</span>{isResume ? <span>{label}</span> : <ParticleLabel>{label}</ParticleLabel>}<ArrowUpRight size={30} /></Link>)}</nav>
      <div className="mobile-menu-bottom"><span className="eyebrow">SAVE FILE 01 / TELANGANA, INDIA</span><a href={SOCIALS.resumePdf} target="_blank" rel="noopener noreferrer">View resume PDF <ArrowUpRight size={15} /></a></div>
    </div>, document.body)}
  </header>;
}
