import Sprite from "@/components/Sprite";

export type Mood = "idle" | "loading" | "thinking" | "talking" | "music" | "game" | "book" | "pot";

// Byte is deliberately faceless: the head is a screen that only ever shows icons.
function Screen({ mood, share }: { mood: Mood; share: number }) {
  // Code brackets
  if (mood === "idle") return <path className="byte-code" d="M37 35l-8 8 8 8M59 35l8 8-8 8M52 33l-8 20" />;
  // The download, as a bar and a number
  if (mood === "loading") return <g fill="currentColor">
    <text className="byte-percent" x="48" y="42" textAnchor="middle">{Math.round(share * 100)}%</text>
    <rect x="28" y="48" width="40" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
    <rect x="30.5" y="50.5" width={35 * share} height="4" />
  </g>;
  // A loading bar
  if (mood === "thinking") return <>
    <rect x="28" y="38" width="40" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect className="byte-loading" x="31" y="41" width="34" height="4" fill="currentColor" />
  </>;
  // Sound bars
  if (mood === "talking") return <g className="byte-bars" fill="currentColor">
    {[28, 37, 46, 55, 64].map((x, index) => <rect key={x} x={x} y="33" width="5" height="20" rx="1.5" style={{ animationDelay: `${index * -.17}s` }} />)}
  </g>;
  // A music note
  if (mood === "music") return <g className="byte-note" fill="currentColor">
    <path d="M44 33l20-4v6l-15 3v16h-5z" /><path d="M59 33h5v17h-5z" /><ellipse cx="43" cy="54" rx="6.5" ry="4.5" /><ellipse cx="58" cy="50" rx="6.5" ry="4.5" />
  </g>;
  // The site's own pixel icons, shown while Byte is idling. The bobbing animation would
  // replace a position set on the same element, so the position sits on an outer one.
  return <g transform="translate(29 32)"><g className="byte-note"><Sprite name={mood === "game" ? "gamepad" : mood} size={38} /></g></g>;
}

/** A small chibi robot: a screen for a head, a box for a body and two floating pads. */
export default function ByteSprite({ mood, size = 76, share = 0 }: { mood: Mood; size?: number; share?: number }) {
  return <svg className="byte-sprite" data-mood={mood} viewBox="0 0 96 112" width={size} height={size * 112 / 96} aria-hidden="true">
    <ellipse className="byte-shadow" cx="48" cy="106" rx="22" ry="4" />
    <g className="byte-float">
      <path className="byte-line" d="M48 14V7" />
      <circle className="byte-antenna" cx="48" cy="6" r="4.5" />
      <rect className="byte-shell" x="4" y="34" width="10" height="18" rx="3" />
      <rect className="byte-shell" x="82" y="34" width="10" height="18" rx="3" />
      <rect className="byte-shell" x="10" y="14" width="76" height="60" rx="18" />
      <rect className="byte-screen" x="19" y="23" width="58" height="42" rx="9" />
      <g className="byte-face"><Screen mood={mood} share={share} /></g>
      <rect className="byte-shell" x="32" y="77" width="32" height="20" rx="8" />
      <path className="byte-core" d="M43 83h10v8H43z" />
      <circle className="byte-shell byte-pad is-left" cx="21" cy="86" r="6.5" />
      <circle className="byte-shell byte-pad is-right" cx="75" cy="86" r="6.5" />
    </g>
  </svg>;
}
