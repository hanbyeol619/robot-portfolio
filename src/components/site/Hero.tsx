"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/data/site";
import { createRobotScene, PHASES } from "./robotScene";

const deg = (r: number) => `${((r * 180) / Math.PI).toFixed(1)}°`;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const robot = createRobotScene(canvas);
    const forced = new URLSearchParams(window.location.search).get("p"); // 확인용 ?p=0.5
    let target = 0;
    let prog = 0;
    let mx = 0, my = 0, smx = 0, smy = 0;
    let raf = 0;
    const cells = hudRef.current?.querySelectorAll<HTMLElement>("[data-k]");

    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", robot.resize);

    const loop = () => {
      const r = section.getBoundingClientRect();
      target = forced !== null ? parseFloat(forced) : Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      prog += (target - prog) * (forced !== null ? 1 : 0.12);
      smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
      if (r.bottom > 0) {
        const q = robot.render(prog, smx, smy);
        const vals: Record<string, string> = {
          step: String(Math.round(prog * 512)).padStart(4, "0"),
          j1: deg(q[0]), j2: deg(q[1]), j3: deg(q[2]), j4: deg(q[3]),
          grip: q[4] > 0.5 ? "Closed" : "Open",
        };
        cells?.forEach((c) => { c.textContent = vals[c.dataset.k ?? ""] ?? ""; });
        hudRef.current?.style.setProperty("--rot", `${q[0] * 57.3}deg`);
        if (phaseRef.current) phaseRef.current.textContent = (PHASES.find(([lim]) => prog < lim) ?? PHASES[0])[1];
        if (barRef.current) barRef.current.style.width = `${(prog * 100).toFixed(1)}%`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", robot.resize);
      robot.dispose();
    };
  }, []);

  return (
    <section className="hero" id="top" ref={sectionRef}>
      <div className="stage">
        <canvas ref={canvasRef} aria-label="OMX-F 로봇팔이 공을 집어 컵에 던지는 3D 장면" role="img" />

        <div className="copy">
          <span className="label">{profile.role} <i className="arrow" /></span>
          <h1>
            See. Follow.
            <br />
            Do it alone.
            <span className="ko">보고, 따라 하고, 스스로.</span>
          </h1>
          <p className="lead">{profile.intro}</p>
          <div className="btns">
            <a className="pill pill--light" href="#work">View projects <i className="arrow" /></a>
            <a className="pill pill--dark" href="#contact">Reach out <i className="arrow" /></a>
          </div>
        </div>

        <div className="hud" ref={hudRef}>
          <div><span>Model</span><b>OMX-F · 5+1 DOF</b></div>
          <div><span>Episode</span><b>042</b></div>
          <div><span>Step</span><b data-k="step">0000</b></div>
          <div><span>Joint 1</span><b data-k="j1">0.0°</b></div>
          <div><span>Joint 2</span><b data-k="j2">0.0°</b></div>
          <div><span>Joint 3</span><b data-k="j3">0.0°</b></div>
          <div><span>Joint 4</span><b data-k="j4">0.0°</b></div>
          <div><span>Gripper</span><b data-k="grip">Open</b></div>
          <i className="gizmo" aria-hidden="true" />
        </div>

        <div className="foot">
          <span>Scroll for more ↓</span>
          <span className="phase" ref={phaseRef}>Idle — scroll to run the episode</span>
          <span>{profile.since}</span>
        </div>
        <div className="bar"><i ref={barRef} /></div>
      </div>
    </section>
  );
}
