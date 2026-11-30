import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, SOCIALS } from "@/utils/constants";
import { PROJECT_DETAILS } from "@/utils/project-details";
import { SIDE_QUESTS } from "@/utils/hobbies";
import ProjectVisual from "@/components/ProjectVisual";
import ChapterHead from "@/components/ChapterHead";
import Unlock from "@/components/game/Unlock";

export default function Projects() {
  return <section className="section-shell work-section" id="projects" aria-labelledby="work-title">
    <ChapterHead episode="第三話" label="Quest log" id="work-title" title="Main quests">
      {PROJECTS.length} builds, each with its own problem to beat. Scroll to flip through them.
    </ChapterHead>
    <Unlock id="quests" />
    <div className="quest-stack">{PROJECTS.map((project, index) => {
      const detail = PROJECT_DETAILS[project.id];
      return <article className={"quest panel " + detail.color} key={project.id} style={{ "--order": index } as React.CSSProperties}>
        <Link href={"/work/" + project.id} className="quest-visual" aria-label={"Read about " + project.title} data-cursor="OPEN">
          <ProjectVisual id={project.id} priority={index === 0} />
        </Link>
        <div className="quest-info">
          <div className="quest-meta"><span>Quest {index + 1} of {PROJECTS.length}</span><span className="quest-stamp">{project.links.live ? "Playable demo" : "Source open"}</span></div>
          <p className="quest-category">{detail.category}</p>
          <h3><Link href={"/work/" + project.id}>{project.title}</Link></h3>
          <p className="quest-headline">{detail.headline}</p>
          <ul className="quest-objectives">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          <div className="project-tags">{project.tech.map(tech => <span key={tech}>{tech}</span>)}</div>
          <div className="project-links">
            <Link className="button" href={"/work/" + project.id} data-sfx>Quest notes <ArrowUpRight size={16} /></Link>
            {project.links.live && <a href={project.links.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
            {detail.sourceAvailable && <a href={project.links.repo} target="_blank" rel="noopener noreferrer">Source ↗</a>}
          </div>
        </div>
      </article>;
    })}</div>
    <div className="side-quests">
      <h3>Side quests <span>fresh from the workbench</span></h3>
      <ul>{SIDE_QUESTS.map(quest => <li key={quest.name}><a href={quest.url} target="_blank" rel="noopener noreferrer" data-cursor="GO" data-sfx>
        <span className="side-mark" aria-hidden="true">!</span><strong>{quest.name}</strong><p>{quest.blurb}</p><small>{quest.tag}</small><ArrowUpRight size={20} aria-hidden="true" />
      </a></li>)}</ul>
      <a className="text-link" href={SOCIALS.github} target="_blank" rel="noopener noreferrer">All repositories on GitHub <ArrowUpRight size={17} /></a>
    </div>
  </section>;
}
