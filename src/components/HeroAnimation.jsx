import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import heroStyles from "../styles/HeroAnimation.css?raw";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ *
 * Tuning knobs. Everything about pacing lives here.
 * ------------------------------------------------------------------ */
export const STORY = {
  // How long the story lasts, in viewport-heights of scrolling. Bigger = slower story.
  scrollScreens: 5.5,
  // Seconds the animation glides to catch up with the scrollbar. Higher = smoother/floatier.
  scrub: 1.2,
  // Frames play strictly in order: run-1 → run-2 → run-3 → run-4 → couple-hug.
  // Share of the run each frame stays on screen (one number per frame; they are normalised).
  frameShares: [0.22, 0.26, 0.26, 0.26],
  // Relative length of each scene inside the scroll (only the ratios matter).
  beats: { intro: 0.5, run: 3.6, hug: 1.4, hold: 0.9, reveal: 1.8, end: 0.6 },
  // Max distance (px) from the centre line to each character at the start. Smaller = closer together.
  startGap: 190,
  // Vertical bounce (px) per footfall.
  bounce: 7,
  // Mirror an image so everyone faces the middle (boy left, girl right).
  flip: { boyIdle: false, girlIdle: true, boyRun: false, girlRun: false, hug: false },
  // Highest run-N.png number looked for in each character folder.
  maxRunFrames: 4,
};

const BASE = import.meta.env.BASE_URL;
const ASSET_DIR = `${BASE}characters/`;
const ASSETS = {
  boyIdle: `${ASSET_DIR}boy/idle.png`,
  girlIdle: `${ASSET_DIR}girl/idle.png`,
  hug: `${ASSET_DIR}couple-hug.png`,
  run: (who, i) => `${ASSET_DIR}${who}/run-${i}.png`,
};

// Fixed decoration layouts (static so React never re-renders anything during scroll).
const CLOUDS = [
  { top: "12%", left: "-4%", scale: 1.15, speed: 46 },
  { top: "24%", left: "68%", scale: 0.85, speed: 58 },
  { top: "6%", left: "40%", scale: 0.6, speed: 64 },
  { top: "40%", left: "86%", scale: 0.55, speed: 52 },
];
const SPARKLES = [
  [8, 30, 0], [18, 62, 1.4], [27, 18, 0.6], [36, 48, 2.2], [52, 12, 1], [61, 36, 2.8],
  [72, 58, 0.3], [83, 24, 1.8], [91, 46, 0.9], [46, 64, 2.5], [12, 78, 1.2], [88, 74, 2],
];
const DRIFT_HEARTS = [
  [6, 0, 9, 0.8], [22, 3, 11, 0.6], [44, 6, 10, 0.5], [63, 1.5, 12, 0.7], [79, 4.5, 9.5, 0.9], [94, 2.5, 11, 0.55],
];
const BURST = [
  { x: -150, y: -170, s: 1.1, r: -18 }, { x: -70, y: -250, s: 0.8, r: -8 }, { x: 10, y: -290, s: 1.4, r: 4 },
  { x: 90, y: -235, s: 0.9, r: 14 }, { x: 160, y: -160, s: 1.05, r: 20 }, { x: -200, y: -70, s: 0.7, r: -24 },
  { x: 210, y: -80, s: 0.75, r: 26 }, { x: -40, y: -140, s: 0.6, r: -6 }, { x: 55, y: -120, s: 0.65, r: 10 },
];

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(img));
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function findRunFrames(who) {
  const frames = [];
  for (let i = 1; i <= STORY.maxRunFrames; i++) {
    const img = await loadImage(ASSETS.run(who, i));
    if (!img) break;
    frames.push(img);
  }
  return frames;
}

/** Which frame to show at run progress p (0..1), in strict order, plus progress inside it. */
function poseFor(p, count) {
  if (p <= 0.0005 || !count) return { index: -1, local: 0 };
  const shares = Array.from({ length: count }, (_, i) => STORY.frameShares[i] ?? 1 / count);
  const total = shares.reduce((a, b) => a + b, 0);
  let edge = 0;
  for (let i = 0; i < count; i++) {
    const next = edge + shares[i] / total;
    if (p < next || i === count - 1) return { index: i, local: Math.min(1, (p - edge) / (next - edge)) };
    edge = next;
  }
  return { index: count - 1, local: 1 };
}

export default function HeroAnimation({
  intro = "Somewhere between hello and forever...",
  kicker = "our little love story",
  heading = "Every love story is special.",
  description = "Happy Birthday My Love",
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let mm;
    const created = [];

    (async () => {
      const [boyIdle, girlIdle, hug, boyRun, girlRun] = await Promise.all([
        loadImage(ASSETS.boyIdle),
        loadImage(ASSETS.girlIdle),
        loadImage(ASSETS.hug),
        findRunFrames("boy"),
        findRunFrames("girl"),
      ]);
      if (cancelled) return;

      if (import.meta.env.DEV) {
        const missing = [];
        if (!boyIdle) missing.push("characters/boy/idle.png");
        if (!girlIdle) missing.push("characters/girl/idle.png");
        if (!boyRun.length) missing.push("characters/boy/run-1.png … run-N.png");
        if (!girlRun.length) missing.push("characters/girl/run-1.png … run-N.png");
        if (!hug) missing.push("characters/couple-hug.png");
        if (missing.length) console.info("[HeroAnimation] Missing assets, using fallbacks:\n  " + missing.join("\n  "));
      }

      const q = sel => root.querySelector(sel);
      const boy = q(".ls-boy");
      const girl = q(".ls-girl");
      const couple = q(".ls-couple");
      const hugEl = q(".ls-hug");
      const hasHug = Boolean(hug);
      if (hasHug) {
        hugEl.querySelector("img").src = hug.src;
        hugEl.hidden = false;
      }

      // Build every running pose once and stack them; switching = toggling a class (no image decode, no flicker).
      const buildPoses = (charEl, frames, flip) => {
        const stride = charEl.querySelector(".ls-stride");
        const idle = stride.querySelector(".ls-pose-idle");
        const tallest = Math.max(...frames.map(f => f.naturalHeight), 1);
        const poses = frames.map(f => {
          const img = document.createElement("img");
          img.src = f.src;
          img.alt = "";
          img.draggable = false;
          img.className = "ls-pose ls-pose-run" + (flip ? " is-flipped" : "");
          img.style.height = `${(f.naturalHeight / tallest) * 100}%`;
          stride.append(img);
          created.push(img);
          return img;
        });
        let current = -2;
        return index => {
          if (index === current) return;
          current = index;
          idle.classList.toggle("is-on", index < 0);
          poses.forEach((p, i) => p.classList.toggle("is-on", i === index));
        };
      };
      const showBoy = buildPoses(boy, boyRun, STORY.flip.boyRun);
      const showGirl = buildPoses(girl, girlRun, STORY.flip.girlRun);
      const boyStride = boy.querySelector(".ls-stride");
      const girlStride = girl.querySelector(".ls-stride");
      const hasFrames = boyRun.length > 0 && girlRun.length > 0;

      const applyRun = p => {
        const b = poseFor(p, boyRun.length);
        const g = poseFor(p, girlRun.length);
        showBoy(b.index);
        showGirl(g.index);
        // One soft hop during each stride frame (not the push-off or the arms-open pose).
        const striding = b.index > 0 && b.index < boyRun.length - 1;
        const y = striding ? -Math.sin(b.local * Math.PI) * STORY.bounce : 0;
        const lean = hasFrames ? 0 : p > 0 && p < 1 ? 4 : 0;
        boyStride.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotate(${lean}deg)`;
        girlStride.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotate(${-lean}deg)`;
      };

      // --- Positions (px from the stage centre line) ---
      const geo = () => {
        const vw = window.innerWidth;
        const wb = boy.offsetWidth;
        const wg = girl.offsetWidth;
        const h = couple.offsetHeight;
        const margin = vw < 640 ? 6 : Math.max(24, vw * 0.07);
        const gap = gsap.utils.clamp(8, STORY.startGap, vw / 2 - margin - Math.max(wb, wg));
        const meet = h * 0.22;               // half-distance between bodies when arms reach out
        return {
          boyStart: -(wb + gap), boyMeet: -(wb + meet),
          girlStart: gap, girlMeet: meet,
          close: meet * 0.9,                 // how much closer they step into the hug
        };
      };

      mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
          small: "(max-width: 640px)",
        },
        ctx => {
          const { reduce, small } = ctx.conditions;
          const b = STORY.beats;
          const tRun = b.intro;
          const tHug = tRun + b.run;
          const tReveal = tHug + b.hug + b.hold;

          if (reduce) {
            root.dataset.phase = "still";
            const g = geo();
            gsap.set(boy, { x: g.boyMeet + g.close });
            gsap.set(girl, { x: g.girlMeet - g.close });
            if (hasHug) gsap.set([boy, girl], { autoAlpha: 0 });
            gsap.set(".ls-intro", { autoAlpha: 0 });
            gsap.set([".ls-heading", ".ls-description"], { autoAlpha: 1, y: 0 });
            return;
          }

          const run = { p: 0 };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => "+=" + window.innerHeight * STORY.scrollScreens,
              pin: true,
              scrub: STORY.scrub,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
            onUpdate() {
              const t = this.time();
              const phase = t < tRun ? "idle" : t < tHug ? "run" : t < tReveal ? "hug" : "reveal";
              if (root.dataset.phase !== phase) root.dataset.phase = phase;
            },
          });

          // Scene 1 -> 2
          tl.to(".ls-hint", { autoAlpha: 0, duration: 0.3 }, 0)
            .to(".ls-intro", { autoAlpha: 0, y: -30, duration: 0.8, ease: "power1.in" }, tRun);

          // Scene 2: one timeline per runner, same ease so their feet and positions stay in sync.
          const runEase = "power1.inOut";
          const boyTl = gsap.timeline()
            .fromTo(boy, { x: () => geo().boyStart }, { x: () => geo().boyMeet, duration: b.run, ease: runEase });
          const girlTl = gsap.timeline()
            .fromTo(girl, { x: () => geo().girlStart }, { x: () => geo().girlMeet, duration: b.run, ease: runEase });
          tl.add(boyTl, tRun)
            .add(girlTl, tRun)
            .to(run, { p: 1, duration: b.run, ease: runEase, onUpdate: () => applyRun(run.p) }, tRun)
            .to(".ls-cloud-layer", { x: -60, duration: b.run + b.hug + b.hold + b.reveal }, tRun)
            .to(".ls-ground", { backgroundPositionX: "-160px", duration: b.run, ease: runEase }, tRun);

          // Scene 3: they step in and melt into the hug.
          tl.to(boy, { x: () => geo().boyMeet + geo().close, duration: 0.45, ease: "power2.inOut" }, tHug)
            .to(girl, { x: () => geo().girlMeet - geo().close, duration: 0.45, ease: "power2.inOut" }, tHug);
          if (hasHug) {
            tl.to([boy, girl], { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, tHug + 0.2)
              .fromTo(hugEl, { autoAlpha: 0, scale: 0.9, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.8)" }, tHug + 0.15);
          }
          tl.to(couple, { y: -14, duration: 0.25, ease: "power2.out" }, tHug + 0.5)
            .to(couple, { y: 0, duration: 0.4, ease: "bounce.out" }, tHug + 0.75)
            .fromTo(".ls-glow", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" }, tHug + 0.2)
            .fromTo(".ls-burst-heart",
              { autoAlpha: 0, x: 0, y: 0, scale: 0.2, rotation: 0 },
              {
                autoAlpha: 1, duration: 0.7, ease: "power2.out", stagger: 0.05,
                x: i => BURST[i].x * (small ? 0.55 : 1), y: i => BURST[i].y * (small ? 0.6 : 1),
                scale: i => BURST[i].s, rotation: i => BURST[i].r,
              }, tHug + 0.45)
            .to(".ls-burst-heart", { autoAlpha: 0, y: "-=50", duration: 0.5, stagger: 0.04 }, tHug + b.hug + b.hold - 0.3)
            .fromTo(".ls-burst-sparkle", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.06, ease: "back.out(3)" }, tHug + 0.6);

          // Scene 4: couple steps back, heading rises in behind them.
          tl.to(couple, { y: small ? "1.5vh" : "2vh", scale: small ? 0.9 : 0.86, transformOrigin: "50% 100%", duration: 1.1, ease: "power2.inOut" }, tReveal)
            .to(".ls-glow", { scale: 1.25, autoAlpha: 0.75, duration: 1.1, ease: "power2.inOut" }, tReveal)
            .fromTo(".ls-heading", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" }, tReveal + 0.3)
            .fromTo(".ls-description", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" }, tReveal + 0.85)
            .to({}, { duration: b.end });

          applyRun(0);
          return () => {
            applyRun(0);
            boyStride.style.transform = "";
            girlStride.style.transform = "";
            root.dataset.phase = "idle";
          };
        },
        root,
      );

      document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    })();

    return () => {
      cancelled = true;
      mm?.revert();
      created.forEach(img => img.remove());
    };
  }, []);

  return <>
    <style>{heroStyles}</style>
    <section className="ls-hero" id="love-story" ref={rootRef} data-phase="idle" aria-label="Our love story">
      <div className="ls-sky" aria-hidden="true">
        <div className="ls-cloud-layer">
          {CLOUDS.map((c, i) => (
            <span key={i} className="ls-cloud" style={{ top: c.top, left: c.left, "--s": c.scale, "--speed": `${c.speed}s` }} />
          ))}
        </div>
        {SPARKLES.map(([x, y, d], i) => (
          <span key={i} className="ls-sparkle" style={{ left: `${x}%`, top: `${y}%`, "--d": `${d}s` }}>✦</span>
        ))}
        {DRIFT_HEARTS.map(([x, d, speed, s], i) => (
          <span key={i} className="ls-drift-heart" style={{ left: `${x}%`, "--d": `${d}s`, "--speed": `${speed}s`, "--s": s }}>♥</span>
        ))}
      </div>

      <p className="ls-intro">{intro}</p>

      <div className="ls-copy">
        <div className="ls-heading">
          <p className="ls-kicker">{kicker}</p>
          <h2>{heading}</h2>
        </div>
        <p className="ls-description">{description}</p>
      </div>

      <div className="ls-ground" aria-hidden="true" />

      <div className="ls-couple">
        <div className="ls-glow" aria-hidden="true" />
        <div className="ls-char ls-boy">
          <div className="ls-shadow" aria-hidden="true" />
          <div className="ls-float">
            <div className="ls-stride">
              <img src={ASSETS.boyIdle} alt="Him, smiling" className={"ls-pose ls-pose-idle is-on" + (STORY.flip.boyIdle ? " is-flipped" : "")} draggable="false" />
            </div>
          </div>
        </div>
        <div className="ls-char ls-girl">
          <div className="ls-shadow" aria-hidden="true" />
          <div className="ls-float ls-float-late">
            <div className="ls-stride">
              <img src={ASSETS.girlIdle} alt="Her, smiling back" className={"ls-pose ls-pose-idle is-on" + (STORY.flip.girlIdle ? " is-flipped" : "")} draggable="false" />
            </div>
          </div>
        </div>
        <div className="ls-hug" hidden>
          <img alt="The two of them in a warm hug" className={STORY.flip.hug ? "is-flipped" : undefined} draggable="false" />
        </div>
        <div className="ls-burst" aria-hidden="true">
          {BURST.map((_, i) => <span key={i} className="ls-burst-heart">♥</span>)}
          <span className="ls-burst-sparkle" style={{ "--bx": -0.42, "--by": 0.02 }}>✦</span>
          <span className="ls-burst-sparkle" style={{ "--bx": 0.36, "--by": -0.1 }}>✦</span>
          <span className="ls-burst-sparkle" style={{ "--bx": -0.12, "--by": -0.2 }}>✧</span>
        </div>
      </div>

      <p className="ls-hint" aria-hidden="true">scroll to begin our story <span>↓</span></p>
    </section>
  </>;
}
