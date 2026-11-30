"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { unlock } from "@/utils/game";

/** Embers drifting up from the fire. Paused while the scene is off screen. */
function Embers({ flare }: { flare: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const boost = useRef(0);
  useEffect(() => { if (flare) boost.current = 90; }, [flare]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    type Ember = { x: number; y: number; vx: number; vy: number; life: number; size: number };
    let embers: Ember[] = [];
    let frame = 0, width = 0, height = 0;
    const resize = () => {
      const scale = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * scale; canvas.height = height * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    const spawn = (strong: boolean) => embers.push({
      x: width * .58 + (Math.random() - .5) * width * .07,
      y: height * .8,
      vx: (Math.random() - .5) * (strong ? 2.4 : .5),
      vy: -(.4 + Math.random() * (strong ? 2.8 : .9)),
      life: 1,
      size: 1 + Math.random() * 2.4,
    });
    const draw = () => {
      context.clearRect(0, 0, width, height);
      if (Math.random() < .22) spawn(false);
      if (boost.current > 0) { spawn(true); spawn(true); boost.current -= 2; }
      embers = embers.filter(ember => ember.life > 0);
      for (const ember of embers) {
        ember.x += ember.vx + Math.sin(ember.y / 24) * .25;
        ember.y += ember.vy;
        ember.life -= .008;
        context.globalAlpha = Math.max(ember.life, 0);
        context.fillStyle = ember.life > .6 ? "#ffd36b" : "#ff6a2b";
        context.fillRect(ember.x, ember.y, ember.size, ember.size);
      }
      frame = requestAnimationFrame(draw);
    };
    resize();
    const sizer = new ResizeObserver(resize);
    sizer.observe(canvas);
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    watcher.observe(canvas);
    return () => { cancelAnimationFrame(frame); sizer.disconnect(); watcher.disconnect(); };
  }, []);

  return <canvas ref={ref} className="camp-embers" aria-hidden="true" />;
}

export default function Camp() {
  const reduced = useReducedMotion();
  const [flare, setFlare] = useState(0);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 70, damping: 18 });
  const sy = useSpring(py, { stiffness: 70, damping: 18 });
  const farX = useTransform(sx, v => v * -8);
  const farY = useTransform(sy, v => v * -5);
  const midX = useTransform(sx, v => v * -16);
  const nearX = useTransform(sx, v => v * 10);
  const tiltX = useTransform(sy, v => v * -4);
  const tiltY = useTransform(sx, v => v * 5);

  const rest = () => { setFlare(value => value + 1); unlock("save"); };

  return <motion.div className="camp" style={reduced ? undefined : { rotateX: tiltX, rotateY: tiltY }}
    onPointerMove={event => {
      if (reduced || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      px.set((event.clientX - box.left) / box.width * 2 - 1);
      py.set((event.clientY - box.top) / box.height * 2 - 1);
    }}
    onPointerLeave={() => { px.set(0); py.set(0); }}>
    <svg viewBox="0 0 600 640" role="img" aria-label="Illustration: a hooded traveller reading a book beside a campfire with a cooking pot, a sword planted in the ground, and a stone watchtower under a large moon." preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="640" fill="var(--sky)" />
      <motion.g style={{ x: farX, y: farY }}>
        <circle cx="420" cy="165" r="104" fill="var(--orb)" />
        <circle cx="420" cy="165" r="130" fill="none" stroke="var(--orb)" strokeWidth="2" strokeDasharray="2 12" className="camp-halo" />
        <g className="camp-stars" fill="var(--star)">
          {[[60, 70], [130, 150], [215, 55], [290, 120], [540, 60], [560, 280], [90, 260], [250, 215]].map(([x, y], i) =>
            <path key={i} style={{ animationDelay: `${i * .37}s` }} d={`M${x} ${y - 7}q1 6 7 7q-6 1-7 7q-1-6-7-7q6-1 7-7z`} />)}
        </g>
        <path d="M-40 420 L90 285 L160 355 L255 250 L365 385 L450 310 L640 440 V640 H-40Z" fill="var(--hill-far)" />
      </motion.g>
      <motion.g style={{ x: midX }}>
        <g stroke="var(--outline)" strokeWidth="4" strokeLinejoin="round">
          <path d="M104 262 V222 L150 238 L104 252" fill="var(--gate)" />
          <path d="M80 470 L90 308 H166 L176 470Z" fill="var(--stone)" />
          <path d="M76 308 V270 H96 V286 H116 V270 H140 V286 H160 V270 H180 V308Z" fill="var(--stone)" />
          <path d="M116 360 q12 -22 24 0 V386 H116Z" fill="var(--eye)" />
          <path d="M92 340 h22 M142 410 h22 M96 430 h26" fill="none" strokeWidth="3" />
        </g>
        <path d="M-40 470 Q110 400 270 465 T640 440 V640 H-40Z" fill="var(--hill-near)" />
      </motion.g>
      <motion.g style={{ x: nearX }}>
        <path d="M-40 545 Q180 495 340 540 T640 525 V660 H-40Z" fill="var(--ground)" />
        {/* planted sword */}
        <g transform="translate(496 372) rotate(8)" stroke="var(--outline)" strokeWidth="4" strokeLinejoin="round">
          <path d="M-9 52 H9 L6 178 L0 190 L-6 178Z" fill="var(--steel)" />
          <rect x="-30" y="40" width="60" height="12" rx="4" fill="var(--gold)" />
          <rect x="-6" y="6" width="12" height="36" fill="var(--cloak-shade)" />
          <circle cx="0" cy="0" r="9" fill="var(--gold)" />
        </g>
        {/* traveller reading */}
        <g className="camp-breathe" stroke="var(--outline)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M84 556 Q86 446 138 396 Q150 336 198 330 Q250 332 256 392 Q298 440 300 556Z" fill="var(--cloak)" />
          <path d="M162 398 Q158 356 198 350 Q240 352 236 396 Q222 428 198 430 Q174 426 162 398Z" fill="var(--cloak-shade)" />
          <path d="M180 388 q8 6 16 0 M208 388 q8 6 16 0" fill="none" stroke="var(--eye)" strokeWidth="4" />
          <path d="M136 440 Q118 520 124 556" fill="none" />
          <path d="M206 478 L262 458 L268 506 L212 528Z" fill="var(--page)" />
          <path d="M206 478 L160 452 L158 500 L212 528Z" fill="var(--page)" />
          <path d="M219 488 l32 -12 M221 502 l32 -12 M196 487 l-26 -15 M198 501 l-26 -15" fill="none" strokeWidth="2.5" />
          <circle cx="160" cy="494" r="11" fill="var(--skin)" />
          <circle cx="263" cy="496" r="11" fill="var(--skin)" />
        </g>
        {/* fire and pot */}
        <ellipse cx="348" cy="556" rx="112" ry="26" fill="var(--glow)" className="camp-glow" />
        <g stroke="var(--outline)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M296 548 L398 572 M300 574 L396 546" stroke="var(--wood)" strokeWidth="15" />
          <g className={"camp-flame" + (flare % 2 ? " flare-a" : flare ? " flare-b" : "")}>
            <path d="M348 468 Q392 512 382 540 Q376 566 348 566 Q316 566 312 538 Q306 512 330 496 Q330 516 342 520 Q334 496 348 468Z" fill="#ff6a2b" />
            <path d="M348 514 Q368 534 363 550 Q359 564 348 564 Q334 562 333 548 Q332 534 348 514Z" fill="#ffd36b" stroke="none" />
          </g>
          <path d="M270 570 L346 400 L428 570" fill="none" stroke="var(--outline)" />
          <path d="M346 402 V436" fill="none" strokeWidth="3" />
          <path d="M310 448 Q310 494 348 494 Q386 494 386 448Z" fill="var(--pot)" />
          <rect x="302" y="436" width="92" height="14" rx="7" fill="var(--pot)" />
        </g>
        <g className="camp-steam" fill="none" stroke="var(--steam)" strokeWidth="5" strokeLinecap="round">
          <path d="M326 424 q-14 -18 0 -34 q14 -16 0 -34" />
          <path d="M368 424 q14 -18 0 -34 q-14 -16 0 -34" />
        </g>
      </motion.g>
    </svg>
    <Embers flare={flare} />
    <button type="button" className="camp-rest" onClick={rest} data-sfx data-cursor="REST">
      <span aria-hidden="true">焚火</span> Rest at the fire
    </button>
    <a className="camp-spot spot-book" href="#bookshelf" data-cursor="READ">Currently: lost in a book</a>
    <a className="camp-spot spot-pot" href="#kitchen" data-cursor="COOK">Something is cooking</a>
    {flare > 0 && <span key={flare} className="camp-saved" aria-hidden="true">GAME SAVED</span>}
  </motion.div>;
}
