"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { profile } from "@/data/site";

const SECTIONS = [
  ["top", "Top"],
  ["work", "Work"],
  ["experience", "Experience"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

/** 부드러운 스크롤 + 등장 효과 + 로더 + 내비 + 왼쪽 세로 인덱스 */
export function Chrome() {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [active, setActive] = useState("top");
  const [clock, setClock] = useState("");
  const lenisRef = useRef<Lenis | null>(null);

  // 로더: 0 → 100 카운트
  useEffect(() => {
    const skip = new URLSearchParams(window.location.search).has("p") || new URLSearchParams(window.location.search).has("at");
    if (skip) { const id = requestAnimationFrame(() => { setCount(100); setDone(true); }); return () => cancelAnimationFrame(id); }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1900);
      setCount(Math.round(100 * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setDone(true), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 부드러운 스크롤
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const at = new URLSearchParams(window.location.search).get("at"); // 확인용 ?at=work
    if (at) setTimeout(() => lenis.scrollTo(`#${at}`, { immediate: true }), 400);
    const lock = (e: Event) => {
      const on = (e as CustomEvent<boolean>).detail;
      if (on) lenis.stop(); else lenis.start();
      document.documentElement.style.overflow = on ? "hidden" : "";
    };
    window.addEventListener("scroll-lock", lock);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.removeEventListener("scroll-lock", lock); };
  }, []);

  // 등장 효과 + 현재 섹션
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    const so = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) so.observe(el); });
    return () => { io.disconnect(); so.disconnect(); };
  }, []);

  // 서울 시각
  useEffect(() => {
    const f = () => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit" }));
    const first = setTimeout(f, 0);
    const id = setInterval(f, 30000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); lenisRef.current?.scrollTo(`#${id}`); };

  return (
    <>
      <div className={`loader${done ? " done" : ""}`} aria-hidden={done}>
        <svg viewBox="0 0 760 420" aria-hidden="true">
          <line pathLength={1} x1="0" y1="360" x2="760" y2="360" />
          <line pathLength={1} x1="80" y1="0" x2="80" y2="420" />
          <line pathLength={1} x1="680" y1="0" x2="680" y2="420" />
          <circle pathLength={1} cx="300" cy="330" r="22" />
          <path pathLength={1} d="M240 360 H360 M300 330 L330 160 L520 120 L560 150" />
          <circle pathLength={1} cx="330" cy="160" r="14" />
          <circle pathLength={1} cx="520" cy="120" r="12" />
          <path pathLength={1} d="M560 150 l28 -10 M560 150 l28 12" />
          <path pathLength={1} d="M600 250 Q 640 300 630 360" />
          <circle pathLength={1} cx="300" cy="210" r="190" />
        </svg>
        <span className="cap">Booting robot · OMX-F</span>
        <span className="count">{String(count).padStart(3, "0")}</span>
      </div>

      <header className="nav">
        <a className="brand" href="#top" onClick={go("top")}><i />{profile.name}</a>
        <ul>
          <li><a href="#work" onClick={go("work")}>Work</a></li>
          <li><a href="#experience" onClick={go("experience")}>Experience</a></li>
          <li><a href="#about" onClick={go("about")}>About</a></li>
        </ul>
        <div className="right">
          <span className="clock">Seoul {clock}</span>
          <a className="pill pill--light" href="#contact" onClick={go("contact")}>Reach out <i className="arrow" /></a>
        </div>
      </header>

      <nav className="side-index" aria-label="섹션">
        {SECTIONS.map(([id, name]) => (
          <a key={id} href={`#${id}`} onClick={go(id)} className={active === id ? "on" : ""}>{name}</a>
        ))}
      </nav>
    </>
  );
}
