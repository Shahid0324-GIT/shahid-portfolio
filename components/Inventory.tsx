"use client";

import { createElement, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Code2 } from "lucide-react";
import { SKILL_GROUPS } from "@/utils/skill-groups";
import { TECH_SKILLS } from "@/utils/constants";
import ChapterHead from "@/components/ChapterHead";

const normalize = (name: string) => name.toLowerCase().replace(/\.js|\s*\(.*?\)|\s+css/g, "").trim();
const icons = new Map(TECH_SKILLS.map(skill => [normalize(skill.name), skill.icon]));

function SkillIcon({ name }: { name: string }) {
  return createElement(icons.get(normalize(name)) || Code2, { "aria-hidden": true });
}

export default function Inventory() {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(SKILL_GROUPS[0].skills[0]);
  const reduced = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = SKILL_GROUPS[active];

  const select = (index: number) => { setActive(index); setPicked(SKILL_GROUPS[index].skills[0]); };

  return <section className="section-shell inventory-section" id="skills" aria-labelledby="skills-title">
    <ChapterHead episode="第二話" label="Inventory" id="skills-title" title="What's in the bag">
      Every tool I carry, sorted into pockets. Pick one up.
    </ChapterHead>
    <div className="inventory panel">
      <div className="inventory-tabs" role="tablist" aria-label="Skill categories">{SKILL_GROUPS.map((item, index) =>
        <button key={item.id} ref={element => { tabs.current[index] = element; }} type="button" role="tab" id={"skill-tab-" + item.id} aria-selected={active === index} aria-controls="skill-panel" tabIndex={active === index ? 0 : -1} data-sfx onClick={() => select(index)} onKeyDown={event => {
          let next = index;
          if (event.key === "ArrowRight") next = (index + 1) % SKILL_GROUPS.length;
          else if (event.key === "ArrowLeft") next = (index + SKILL_GROUPS.length - 1) % SKILL_GROUPS.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = SKILL_GROUPS.length - 1;
          else return;
          event.preventDefault(); select(next); tabs.current[next]?.focus();
        }}>{item.name}<small>{item.skills.length}</small></button>)}
      </div>
      <div className="inventory-body" id="skill-panel" role="tabpanel" aria-labelledby={"skill-tab-" + group.id}>
        <div className="inventory-slots" key={group.id}>{group.skills.map((name, index) => <motion.button type="button" key={name} className="slot" aria-pressed={picked === name} data-cursor="EQUIP"
            onClick={() => setPicked(name)} onPointerEnter={() => setPicked(name)} onFocus={() => setPicked(name)}
            initial={reduced ? false : { opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 20, delay: index * .035 }}>
            <SkillIcon name={name} /><span>{name}</span>
          </motion.button>)}</div>
        <aside className="inventory-detail" aria-live="polite">
          <motion.div key={picked} initial={reduced ? false : { rotate: -25, scale: .6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}><SkillIcon name={picked} /></motion.div>
          <small>{group.name}</small>
          <strong>{picked}</strong>
          <p>{group.note}</p>
        </aside>
      </div>
    </div>
  </section>;
}
