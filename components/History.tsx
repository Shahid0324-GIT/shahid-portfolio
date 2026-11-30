"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Flame } from "lucide-react";
import { WORK, SOCIALS } from "@/utils/constants";
import ChapterHead from "@/components/ChapterHead";

export default function History() {
  const path = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: path, offset: ["start 75%", "end 55%"] });
  const length = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return <section className="section-shell experience-section" id="experience" aria-labelledby="experience-title">
    <ChapterHead episode="第四話" label="Story so far" id="experience-title" title="Save points">
      From mentoring developers to building production systems. Each stop unlocked something.
    </ChapterHead>
    <ol className="trail" ref={path}>
      <motion.li className="trail-line" aria-hidden="true" style={{ scaleY: reduced ? 1 : length }} />
      {WORK.map(job => <motion.li key={job.id} className="save-point"
        initial={reduced ? false : { opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .35 }} transition={{ type: "spring", stiffness: 180, damping: 20 }}>
        <motion.span className="save-flame" aria-hidden="true" initial={reduced ? false : { scale: .4, filter: "grayscale(1)" }} whileInView={{ scale: 1, filter: "grayscale(0)" }} viewport={{ once: true, margin: "0px 0px -35% 0px" }}><Flame size={22} /></motion.span>
        <article className="panel job">
          <p className="job-period">{job.period} <span>{job.type}</span></p>
          <h3>{job.role}</h3>
          <p className="job-company">{job.company}</p>
          <p className="job-description">{job.description}</p>
          <details><summary data-sfx>Loot from this chapter <span aria-hidden="true">+</span></summary><ul>{job.achievements.map(item => <li key={item}>{item}</li>)}</ul></details>
        </article>
      </motion.li>)}
    </ol>
    <a className="text-link" href={SOCIALS.resumePdf} target="_blank" rel="noopener noreferrer">The full story, in my resume <ArrowUpRight size={17} /></a>
  </section>;
}
