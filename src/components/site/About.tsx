"use client";

import { useEffect, useRef, useState } from "react";
import { aboutPhotos, aboutPhotosTitle, coverLetter, profile, stats } from "@/data/site";

const SLIDE_MS = 4200;

// 화면에 친 명령 → 관절이 실제로 움직인다 (각도: j1 어깨, j2 팔꿈치, j3 손목, g 그리퍼 0~1)
const STEPS: { cmd: string; q: [number, number, number, number] }[] = [
  { cmd: "arm.home()", q: [-60, 50, 40, 0] },
  { cmd: "arm.joint(1).to(-55)", q: [-55, 50, 40, 0] },
  { cmd: "arm.joint(2).to(90)", q: [-55, 90, 40, 0] },
  { cmd: "arm.joint(3).to(50)", q: [-55, 90, 50, 0] },
  { cmd: "gripper.close()", q: [-55, 90, 50, 1] },
  { cmd: "arm.joint(1).to(-85)", q: [-85, 90, 50, 1] },
  { cmd: "arm.joint(3).to(-10)", q: [-85, 90, -10, 1] },
  { cmd: "gripper.open()", q: [-85, 90, -10, 0] },
];

// 2D 순기구학 (SVG 좌표, 위가 -y)
const L1 = 92, L2 = 80, L3 = 26, BASE = { x: 150, y: 196 }, FLOOR = 212, BALL_R = 7;
const rad = (d: number) => (d * Math.PI) / 180;
function fk([a1, a2, a3]: [number, number, number, number]) {
  const t1 = rad(a1), t2 = t1 + rad(a2), t3 = t2 + rad(a3);
  const p1 = { x: BASE.x + L1 * Math.cos(t1), y: BASE.y + L1 * Math.sin(t1) };
  const p2 = { x: p1.x + L2 * Math.cos(t2), y: p1.y + L2 * Math.sin(t2) };
  const p3 = { x: p2.x + L3 * Math.cos(t3), y: p2.y + L3 * Math.sin(t3) };
  const hold = { x: p3.x + 12 * Math.cos(t3), y: p3.y + 12 * Math.sin(t3) };
  return { t3, p1, p2, p3, hold };
}
const BALL_REST = { x: fk(STEPS[3].q).hold.x, y: FLOOR - BALL_R };

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function CountUp({ to, run }: { to: string; run: boolean }) {
  const n = parseInt(to, 10);
  const [v, setV] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (!run || done.current || Number.isNaN(n)) return;
    done.current = true;
    setV(n > 1000 ? n - 40 : 0);
    const from = n > 1000 ? n - 40 : 0; // 2021은 1981부터
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      setV(Math.round(from + (n - from) * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, n]);
  return <>{Number.isNaN(n) ? to : v}</>;
}

/** 콘솔에 명령이 타이핑되면 옆의 팔이 그대로 움직인다 */
function ScreenToJoints({ run }: { run: boolean }) {
  const [lines, setLines] = useState<string[]>([]);
  const [typing, setTyping] = useState("");
  const [q, setQ] = useState<[number, number, number, number]>(STEPS[0].q);
  const cur = useRef<[number, number, number, number]>(STEPS[0].q);
  const [ball, setBall] = useState(BALL_REST);

  // 타이핑 → 실행 루프
  useEffect(() => {
    if (!run) return;
    let alive = true;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const tween = (to: [number, number, number, number], ms: number) =>
      new Promise<void>((res) => {
        const from = cur.current;
        const t0 = performance.now();
        const tick = (t: number) => {
          if (!alive) return res();
          const k = Math.min(1, (t - t0) / ms);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const next = from.map((f, i) => f + (to[i] - f) * e) as [number, number, number, number];
          cur.current = next;
          setQ(next);
          if (next[3] > 0.6) setBall(fk(next).hold); // 쥐고 있으면 손을 따라감
          if (k < 1) requestAnimationFrame(tick); else res();
        };
        requestAnimationFrame(tick);
      });
    (async () => {
      const drop = () =>
        new Promise<void>((res) => {
          const start = fk(cur.current).hold;
          const t0 = performance.now();
          const tick = (t: number) => {
            if (!alive) return res();
            const k = Math.min(1, (t - t0) / 520);
            setBall({ x: start.x + 18 * k, y: start.y + (FLOOR - BALL_R - start.y) * k * k });
            if (k < 1) requestAnimationFrame(tick); else res();
          };
          requestAnimationFrame(tick);
        });
      while (alive) {
        setLines([]);
        setBall(BALL_REST);
        for (const s of STEPS) {
          for (let i = 1; i <= s.cmd.length && alive; i++) { setTyping(s.cmd.slice(0, i)); await sleep(38); }
          await sleep(160);
          if (!alive) return;
          setTyping("");
          setLines((l) => [...l.slice(-3), s.cmd]);
          await tween(s.q, 750);
          if (s.cmd === "gripper.open()") await drop();
          await sleep(260);
        }
        await sleep(1400);
      }
    })();
    return () => { alive = false; };
  }, [run]);

  const [, , , g] = q;
  const [a1, a2, a3] = q;
  const { t3, p1, p2, p3 } = fk(q);
  const base = BASE;
  const open = 13 - g * 6;
  const nx = -Math.sin(t3), ny = Math.cos(t3);
  const f = (sgn: number) => {
    const bx = p3.x + nx * open * sgn, by = p3.y + ny * open * sgn;
    return `M${bx} ${by} l${Math.cos(t3) * 20} ${Math.sin(t3) * 20}`;
  };

  return (
    <div className="s2j">
      <div className="console mono" aria-hidden="true">
        <div className="bar"><i /><i /><i /><span>~/omx — teleop.py</span></div>
        <div className="body">
          {lines.map((l, i) => <div key={`${l}-${i}`} className="ok"><b>›</b> {l} <em>✓</em></div>)}
          <div><b>›</b> {typing}<span className="caret" /></div>
        </div>
      </div>
      <div className="arrow-flow" aria-hidden="true"><span /></div>
      <div className="arm2d">
        <svg viewBox="40 40 300 180" role="img" aria-label="명령에 따라 움직이는 로봇팔">
          <line x1="40" y1={FLOOR} x2="340" y2={FLOOR} className="floor" />
          <rect x={base.x - 30} y={base.y + 2} width="60" height={FLOOR - base.y - 2} rx="3" className="base" />
          <circle cx={ball.x} cy={ball.y} r={BALL_R} className="ball" />
          <path d={`M${base.x} ${base.y} L${p1.x} ${p1.y} L${p2.x} ${p2.y} L${p3.x} ${p3.y}`} className="link" />
          <path d={`${f(1)} ${f(-1)}`} className="finger" />
          {[base, p1, p2].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="7" className="joint" />)}
          <circle cx={p3.x} cy={p3.y} r="4" className="joint small" />
        </svg>
        <div className="readout mono">
          <span>J1 {Math.round(a1)}°</span><span>J2 {Math.round(a2)}°</span><span>J3 {Math.round(a3)}°</span><span>GRIP {g > 0.5 ? "CLOSED" : "OPEN"}</span>
        </div>
      </div>
    </div>
  );
}

export function About() {
  const [headRef, headIn] = useInView<HTMLDivElement>(0.4);
  const [gridRef, gridIn] = useInView<HTMLDivElement>(0.15);
  const photoRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false); // 한 번이라도 직접 넘기면 자동 넘김 끔
  const swipeX = useRef<number | null>(null);
  const swiped = useRef(false);
  const go = (d: number) => {
    setManual(true);
    setSlide((s) => (s + d + aboutPhotos.length) % aboutPhotos.length);
  };

  // 경험 사진 자동 넘김 (마우스를 올리면 멈춤, 직접 넘기면 끔)
  useEffect(() => {
    if (!gridIn || paused || manual || aboutPhotos.length < 2) return;
    const t = setTimeout(() => setSlide((s) => (s + 1) % aboutPhotos.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [slide, gridIn, paused, manual]);

  // 사진 패럴랙스
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = photoRef.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.setProperty("--py", `${(k * -40).toFixed(1)}px`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const words = ["From", "screen", "to", "joints."];

  return (
    <section className="about" id="about">
      <div className={`head${headIn ? " in" : ""}`} ref={headRef}>
        <span className="label">About <i className="arrow" /></span>
        <h2 className="h-section split">
          {words.map((w, i) => (
            <span className="w" key={w} style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
              <span className={w === "screen" ? "scr" : w === "joints." ? "jnt" : undefined}>{w}</span>
            </span>
          ))}
        </h2>
        <p>웹에서는 코드가 화면만 바꿨지만, 로봇은 코드 한 줄에 관절이 실제로 움직여요. 그 순간에 마음을 빼앗겨 로봇 개발로 넘어왔습니다.</p>
      </div>

      <div className={`bento${gridIn ? " in" : ""}`} ref={gridRef}>
        {[0, 1, 2].map((i) => (
          <div className="cell stat" key={i} style={{ gridColumn: 1, "--d": `${i * 110}ms` } as React.CSSProperties}>
            <div className="v"><CountUp to={stats[i].value} run={gridIn} /></div>
            <div className="k">{stats[i].label}</div>
            <span className="meter"><i /></span>
          </div>
        ))}
        <div
          className="cell photo"
          ref={photoRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onPointerDown={(e) => { swipeX.current = e.clientX; }}
          onPointerUp={(e) => {
            const dx = e.clientX - (swipeX.current ?? e.clientX);
            swipeX.current = null;
            swiped.current = Math.abs(dx) > 40;
            if (swiped.current) go(dx < 0 ? 1 : -1);
          }}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label="경험 사진"
          style={{ gridColumn: 2, gridRow: "1 / span 3", "--d": "120ms" } as React.CSSProperties}
        >
          {aboutPhotos.map((p, i) => {
            const still = p.type === "video" ? p.poster : p.src;
            return (
              <div key={p.src} className={`slide${i === slide ? " on" : ""}`} aria-hidden={i !== slide}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="bg" src={still} alt="" />
                {p.type === "video" && i === slide ? (
                  <video className="fg" src={p.src} poster={p.poster} autoPlay muted loop playsInline aria-label={p.caption} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="fg" src={still} alt={p.caption ?? aboutPhotosTitle.title} />
                )}
              </div>
            );
          })}
          {aboutPhotos.length > 1 && (
            <>
              <button className="nav prev" aria-label="이전 사진" onClick={() => { if (!swiped.current) go(-1); }}><span>←</span></button>
              <button className="nav next" aria-label="다음 사진" onClick={() => { if (!swiped.current) go(1); }}><span>→</span></button>
            </>
          )}
          {aboutPhotos.length === 0 && <div className="empty mono">Photo</div>}
          {aboutPhotos[slide] && (
            <div className="cap" key={slide}>
              <b>{aboutPhotosTitle.title}</b>
              <span className="meta">{aboutPhotosTitle.meta}</span>
              {aboutPhotos[slide].caption && <span className="desc">{aboutPhotos[slide].caption}</span>}
            </div>
          )}
          {aboutPhotos.length > 1 && <div className="pager">
            <span className="mono count">{String(slide + 1).padStart(2, "0")} / {String(aboutPhotos.length).padStart(2, "0")}</span>
            <div className="bars">
              {aboutPhotos.map((p, i) => (
                <button
                  key={p.src}
                  aria-label={`${i + 1}번째`}
                  className={i === slide ? "on" : i < slide ? "done" : undefined}
                  onClick={() => { setManual(true); setSlide(i); }}
                  style={{ "--dur": `${SLIDE_MS}ms`, animationPlayState: paused || manual ? "paused" : "running" } as React.CSSProperties}
                ><i /></button>
              ))}
            </div>
          </div>}
        </div>
        <div className="cell text" style={{ gridColumn: 3, gridRow: "1 / span 3", "--d": "240ms" } as React.CSSProperties}>
          <div className="letter-head">
            <span className="tag mono">{coverLetter.title}</span>
            <h3>{profile.nameKo} · {profile.name}</h3>
          </div>
          <div className="letter">
            {coverLetter.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
          </div>
          <div className="chips">
            {["물류 현장", "사무 개선", "웹 개발 독학", "ROS 2", "로봇 제어", "모방학습"].map((c, i) => (
              <span key={c} style={{ "--d": `${500 + i * 70}ms` } as React.CSSProperties}>{c}</span>
            ))}
          </div>
        </div>
        <div className="cell wide" style={{ gridColumn: "1 / -1", "--d": "360ms" } as React.CSSProperties}>
          <span className="tag mono">Screen → Joints</span>
          <ScreenToJoints run={gridIn} />
        </div>
      </div>
    </section>
  );
}
