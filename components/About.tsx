import { ArrowUpRight } from "lucide-react";
import { DATA, SOCIALS } from "@/utils/constants";
import ChapterHead from "@/components/ChapterHead";
import MangaStrip from "@/components/MangaStrip";
import Unlock from "@/components/game/Unlock";

// Each number comes from the work history in utils/constants.ts.
const stats = [
  { value: DATA.experience.replace(" Years", ""), label: "Level", detail: "years building software" },
  { value: "300+", label: "Party members", detail: "students mentored" },
  { value: "500+", label: "Bugs scouted", detail: "student projects debugged" },
  { value: "40%", label: "Speed buff", detail: "faster initial loads at Codseg & Paradigm Shift AI" },
];

export default function About() {
  return <section className="section-shell about-section" id="about" aria-labelledby="about-title">
    <ChapterHead episode="第一話" label="Character sheet" id="about-title" title={<>The person<br />holding the controller</>} />
    <div className="sheet">
      <div className="panel sheet-bio">
        <dl className="sheet-id">
          <div><dt>Name</dt><dd>{DATA.name}</dd></div>
          <div><dt>Class</dt><dd>{DATA.role}</dd></div>
          <div><dt>Origin</dt><dd>{DATA.location}</dd></div>
          <div><dt>Passives</dt><dd>Gamer · Manga reader · Fantasy nerd · Cook · Star Wars &amp; Marvel fan</dd></div>
        </dl>
        <p>I bring interfaces, APIs and data together to build software that feels simple, even when the engineering behind it isn&apos;t.</p>
        <p>My work spans AI-powered platforms, real-time systems and developer tools. I care about how a page feels, how an API behaves, and what happens when a system grows.</p>
        <a className="text-link" href={SOCIALS.github} target="_blank" rel="noopener noreferrer">Inspect my GitHub <ArrowUpRight size={17} /></a>
      </div>
      <ul className="sheet-stats">{stats.map(stat => <li className="panel" key={stat.label} data-cursor="STAT"><small>{stat.label}</small><strong>{stat.value}</strong><span>{stat.detail}</span></li>)}</ul>
    </div>
    <Unlock id="profile" />
    <MangaStrip />
  </section>;
}
