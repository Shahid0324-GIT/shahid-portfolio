import Image from "next/image";
import { ArrowRight, FileText, Braces } from "lucide-react";
import { PROJECT_DETAILS, Shot } from "@/utils/project-details";

export default function ProjectVisual({ id, priority = false, shot }: { id: string; priority?: boolean; shot?: Shot }) {
  const detail = PROJECT_DETAILS[id];
  const image = shot ?? detail.shots[0];
  if (image) return <div className={"project-visual " + detail.color}>
    <div className="browser-frame">
      <div className="browser-bar"><i /><i /><i /><span>{image.label}</span><span>↗</span></div>
      <div className="screenshot-wrap"><Image src={image.src} alt={image.alt} width={1440} height={900} priority={priority} sizes="(max-width: 900px) 90vw, 55vw" /></div>
    </div>
    <span className="visual-caption">{image.caption}</span>
  </div>;
  // Only Reverse ATS has no screenshot, so it keeps a labelled illustration.
  return <div className={"project-visual " + detail.color}>
    <div className="concept-visual">
      <div className="concept-top"><FileText size={24} /><span>reverse ats<span className="concept-sub">A MORE STRUCTURED START</span></span><Braces size={22} /></div>
      <div className="resume-concept"><div className="resume-notes"><span>your experience</span><i /><i /><i /><i /></div><ArrowRight /><div className="resume-sheet"><strong>YOUR NEXT CHAPTER</strong><span>EXPERIENCE</span><i /><i /><span>PROJECTS</span><i /><i /></div></div>
      <div className="concept-footer"><span>GEMINI + STREAMING</span><span>Structured LaTeX</span></div>
    </div>
    <span className="visual-caption">ILLUSTRATED PROJECT CONCEPT</span>
  </div>;
}
