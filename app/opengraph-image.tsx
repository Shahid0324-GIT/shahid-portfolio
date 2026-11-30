import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DATA } from "@/utils/constants";

export const alt = "Shahid, fullstack engineer. A campfire scene with a hooded reader, a cooking pot and a watchtower.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#17141f", RED = "#c8261d", PAPER = "#f7f5ef";

const svgUri = (svg: string) => "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");

// The day-time version of the hero illustration in components/game/Camp.tsx.
const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="512" viewBox="0 0 600 640">
<rect width="600" height="640" fill="#f3d9a4"/>
<circle cx="420" cy="165" r="104" fill="#fff3cf"/>
<circle cx="420" cy="165" r="130" fill="none" stroke="#fff3cf" stroke-width="3" stroke-dasharray="3 12"/>
<path d="M-40 420L90 285L160 355L255 250L365 385L450 310L640 440V640H-40Z" fill="#d49a72"/>
<g stroke="#17141f" stroke-width="4" stroke-linejoin="round">
<path d="M104 262V222L150 238L104 252" fill="#a7271f"/>
<path d="M80 470L90 308H166L176 470Z" fill="#b99a86"/>
<path d="M76 308V270H96V286H116V270H140V286H160V270H180V308Z" fill="#b99a86"/>
<path d="M116 360q12-22 24 0V386H116Z" fill="#ffe9a8"/>
</g>
<path d="M-40 470Q110 400 270 465T640 440V640H-40Z" fill="#7f8a5c"/>
<path d="M-40 545Q180 495 340 540T640 525V660H-40Z" fill="#4d5a3c"/>
<g transform="translate(496 372) rotate(8)" stroke="#17141f" stroke-width="4" stroke-linejoin="round">
<path d="M-9 52H9L6 178L0 190L-6 178Z" fill="#dfe4ea"/>
<rect x="-30" y="40" width="60" height="12" rx="4" fill="#e8ac24"/>
<rect x="-6" y="6" width="12" height="36" fill="#3a2230"/>
<circle r="9" fill="#e8ac24"/>
</g>
<g stroke="#17141f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path d="M84 556Q86 446 138 396Q150 336 198 330Q250 332 256 392Q298 440 300 556Z" fill="#c8261d"/>
<path d="M162 398Q158 356 198 350Q240 352 236 396Q222 428 198 430Q174 426 162 398Z" fill="#3a2230"/>
<path d="M180 388q8 6 16 0M208 388q8 6 16 0" fill="none" stroke="#ffe9a8" stroke-width="4"/>
<path d="M136 440Q118 520 124 556" fill="none"/>
<path d="M206 478L262 458L268 506L212 528Z" fill="#fffaf0"/>
<path d="M206 478L160 452L158 500L212 528Z" fill="#fffaf0"/>
<circle cx="160" cy="494" r="11" fill="#f0bd94"/>
<circle cx="263" cy="496" r="11" fill="#f0bd94"/>
</g>
<ellipse cx="348" cy="556" rx="112" ry="26" fill="#ffb84d" fill-opacity="0.35"/>
<g stroke="#17141f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path d="M296 548L398 572M300 574L396 546" stroke="#7a4a26" stroke-width="15"/>
<path d="M348 468Q392 512 382 540Q376 566 348 566Q316 566 312 538Q306 512 330 496Q330 516 342 520Q334 496 348 468Z" fill="#ff6a2b"/>
<path d="M348 514Q368 534 363 550Q359 564 348 564Q334 562 333 548Q332 534 348 514Z" fill="#ffd36b" stroke="none"/>
<path d="M270 570L346 400L428 570" fill="none"/>
<path d="M346 402V436" fill="none" stroke-width="3"/>
<path d="M310 448Q310 494 348 494Q386 494 386 448Z" fill="#3b3844"/>
<rect x="302" y="436" width="92" height="14" rx="7" fill="#3b3844"/>
</g>
<g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round">
<path d="M326 424q-14-18 0-34q14-16 0-34"/>
<path d="M368 424q14-18 0-34q-14-16 0-34"/>
</g>
</svg>`;

/** Fetches a Google font at build time, as next/font does for the pages. */
async function googleFont(name: string, query: string, weight: 400 | 700) {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=" + query)).text();
    const url = css.match(/src: url\(([^)]+)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    return { name, weight, style: "normal" as const, data: await (await fetch(url)).arrayBuffer() };
  } catch {
    // The image still renders with the default font.
    return null;
  }
}

export default async function OpenGraphImage() {
  const [mark, ...loaded] = await Promise.all([
    readFile(join(process.cwd(), "public/logo.svg"), "utf8"),
    googleFont("Display", "Dela+Gothic+One", 400),
    googleFont("Hand", "Yusei+Magic", 400),
    googleFont("Body", "Zen+Kaku+Gothic+New:wght@700", 700),
  ]);
  const fonts = loaded.filter(font => font !== null);

  return new ImageResponse(
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", height: "100%", padding: "0 66px 0 60px", background: PAPER, color: INK, fontFamily: "Body" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 520 }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: "Display", fontSize: 30 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={svgUri(mark)} width={52} height={52} style={{ marginRight: 16 }} />
          <span>shahid</span><span style={{ color: RED }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Hand", fontSize: 46, transform: "rotate(-3deg)", alignSelf: "flex-start" }}>Hey, I&apos;m</div>
          <div style={{ display: "flex", fontFamily: "Display", fontSize: 104, lineHeight: 1.15, textShadow: "7px 7px 0 " + RED }}>SHAHID</div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 28 }}>{DATA.role} · {DATA.location}</div>
        </div>
        <div style={{ display: "flex" }}>
          {["Code", "Games", "Manga", "Books", "Cooking"].map((item, index) =>
            <div key={item} style={{ display: "flex", marginRight: 12, padding: "9px 16px", border: "3px solid " + INK, borderRadius: 6, background: index ? "#ffffff" : RED, color: index ? INK : "#ffffff", boxShadow: "4px 4px 0 " + INK, fontSize: 21 }}>{item}</div>)}
        </div>
      </div>
      <div style={{ display: "flex", position: "relative", border: "6px solid " + INK, boxShadow: "14px 14px 0 " + INK }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={svgUri(scene)} width={480} height={512} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "absolute", left: -30, top: 30, padding: "12px 10px", background: RED, color: "#ffffff", border: "4px solid " + INK, boxShadow: "5px 5px 0 " + INK, fontFamily: "Display", fontSize: 24, lineHeight: 1.35 }}>
          {["冒", "険", "の", "書"].map(character => <span key={character}>{character}</span>)}
        </div>
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
