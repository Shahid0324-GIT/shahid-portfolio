import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Download, Mail, MapPin, Github, Linkedin } from "lucide-react";
import { DATA, SOCIALS, WORK, PROJECTS } from "@/utils/constants";
import { SKILL_GROUPS } from "@/utils/skill-groups";
import { PROJECT_DETAILS } from "@/utils/project-details";
import Sprite, { SpriteName } from "@/components/Sprite";

export const metadata: Metadata = {
  title: "Mohammed Jameel Shahid | Resume & Experience",
  description: "A concise overview of Shahid's software engineering experience, technical skills, tools, projects, and contact details.",
  alternates: { canonical: "/resume" },
};

function SectionHead({ sprite, label, title, id, meta }: { sprite: SpriteName; label: string; title: string; id: string; meta: string }) {
  return <header className="rv-head">
    <span className="rv-icon"><Sprite name={sprite} size={32} /></span>
    <div><p>{label}</p><h2 id={id}>{title}</h2></div>
    <span className="rv-badge">{meta}</span>
  </header>;
}

export default function ResumePage() {
  const featured = PROJECTS.slice(0, 4);
  const contacts = [
    { label: "Email", value: DATA.email, href: "mailto:" + DATA.email },
    { label: "GitHub", value: "Shahid0324-GIT", href: SOCIALS.github },
    { label: "LinkedIn", value: "mohammed-shahid1", href: SOCIALS.linkedin },
    { label: "Location", value: DATA.location },
  ];

  return <main id="top" className="resume-page">
    <article className="rv-frame" aria-label="Professional resume">
      <header className="rv-hero" id="summary">
        <p className="rv-pill"><i /> Software engineering · Professional overview</p>
        <h1>{DATA.name}</h1>
        <p className="rv-role">Full Stack Developer <span aria-hidden="true">/</span> Software Engineer</p>
        <p className="rv-summary">I build web applications from interface to infrastructure. My work spans AI-powered healthcare and property platforms, real-time systems, and developer tools, with a focus on performance, dependable APIs, and maintainable software.</p>
        <div className="rv-actions">
          <a className="rv-button solid" href={SOCIALS.resumePdf} target="_blank" rel="noopener noreferrer"><Download size={15} />Download PDF</a>
          <a className="rv-button" href={"mailto:" + DATA.email}><Mail size={15} />Email me</a>
          <a className="rv-button" href={SOCIALS.github} target="_blank" rel="noopener noreferrer"><Github size={15} />GitHub</a>
          <a className="rv-button" href={SOCIALS.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={15} />LinkedIn</a>
        </div>
        <div className="rv-hero-sprites" aria-hidden="true"><Sprite name="terminal" size={84} /><Sprite name="gamepad" size={64} /><Sprite name="book" size={64} /></div>
      </header>

      <dl className="rv-facts">
        <div><dt>Based in</dt><dd><MapPin size={14} />{DATA.location}</dd></div>
        <div><dt>Experience</dt><dd>{DATA.experience.toLowerCase()}</dd></div>
        <div><dt>Primary focus</dt><dd>Full stack · AI applications</dd></div>
        <div><dt>Current stack</dt><dd>Next.js · FastAPI · PostgreSQL</dd></div>
      </dl>

      <section className="rv-section" id="experience" aria-labelledby="resume-experience-title">
        <SectionHead sprite="briefcase" label="Experience" title="Professional experience" id="resume-experience-title" meta={`${WORK.length} roles`} />
        {WORK.map(job => <article key={job.id} className="rv-job">
          <div className="rv-job-meta"><span>{job.period}</span><span>{job.type}</span></div>
          <div className="rv-job-body">
            <h3>{job.role}</h3>
            <p className="rv-company">{job.company}</p>
            <p>{job.description}</p>
            <ul>{job.achievements.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        </article>)}
      </section>

      <section className="rv-section" id="skills" aria-labelledby="resume-skills-title">
        <SectionHead sprite="terminal" label="Capabilities" title="Technical skills & tools" id="resume-skills-title" meta="Stack + tools" />
        <div className="rv-grid rv-skills">{SKILL_GROUPS.map(group => <div className="rv-cell" key={group.id}>
          <h3>{group.name}<span>{group.skills.length}</span></h3>
          <ul>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
        </div>)}</div>
      </section>

      <section className="rv-section" id="projects" aria-labelledby="resume-projects-title">
        <SectionHead sprite="folder" label="Selected work" title="Applied engineering" id="resume-projects-title" meta="Personal projects" />
        <div className="rv-grid rv-projects">{featured.map(project => {
          const shot = PROJECT_DETAILS[project.id].shots[0];
          return <article className="rv-cell rv-project" key={project.id}>
            {shot && <Link className="rv-shot" href={"/work/" + project.id} aria-label={"Read about " + project.title}><Image src={shot.src} alt={shot.alt} width={1440} height={900} sizes="(max-width: 700px) 90vw, 480px" /></Link>}
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className="rv-stack">{project.tech.join(" · ")}</p>
            <div className="rv-links">
              <a href={project.links.repo} target="_blank" rel="noopener noreferrer" aria-label={project.title + " source code"}>Source <ArrowUpRight size={13} /></a>
              {project.links.live && <a href={project.links.live} target="_blank" rel="noopener noreferrer" aria-label={project.title + " live demo"}>Demo <ArrowUpRight size={13} /></a>}
            </div>
          </article>;
        })}</div>
        <a className="rv-more" href={SOCIALS.github} target="_blank" rel="noopener noreferrer">More projects on GitHub <ArrowRight size={14} /></a>
      </section>

      <section className="rv-section" id="contact" aria-labelledby="resume-contact-title">
        <SectionHead sprite="mail" label="Contact" title="Let's connect" id="resume-contact-title" meta="Open a thread" />
        <dl className="rv-grid rv-contact">{contacts.map(item => <div className="rv-cell" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.href ? <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{item.value}<ArrowUpRight size={14} /></a> : item.value}</dd>
        </div>)}</dl>
      </section>

      <footer className="rv-footer"><span>© {new Date().getFullYear()} {DATA.name}</span><Link href="/">Explore the full portfolio <ArrowUpRight size={13} /></Link></footer>
    </article>
  </main>;
}
