export default function ChapterHead({ episode, label, id, title, children }: { episode: string; label: string; id: string; title: React.ReactNode; children?: React.ReactNode }) {
  return <div className="chapter-head">
    <p className="chapter-tag"><span lang="ja">{episode}</span>{label}</p>
    <h2 id={id}>{title}</h2>
    {children && <p className="chapter-intro">{children}</p>}
  </div>;
}
