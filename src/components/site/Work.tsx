"use client";

import { useCallback, useEffect, useState } from "react";
import { works, type Work as WorkT } from "@/data/site";

/** 작업 그리드: 3D 그림 카드 → 클릭하면 실제 사진·영상 갤러리 */
export function Work() {
  const [open, setOpen] = useState<WorkT | null>(null);
  const [idx, setIdx] = useState(0);

  const show = (w: WorkT) => { setOpen(w); setIdx(0); };
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => {
    if (!open) return;
    setIdx((i) => (i + d + open.gallery.length) % open.gallery.length);
  }, [open]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("scroll-lock", { detail: !!open }));
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  const m = open?.gallery[idx];

  return (
    <section className="work" id="work">
      <div className="head">
        <div>
          <span className="label">Featured work <i className="arrow" /></span>
          <h2 className="h-section reveal">Things that learn by watching.</h2>
        </div>
        <p className="count mono">({String(works.length).padStart(2, "0")}) Projects</p>
      </div>

      <div className="grid">
        {works.map((w, i) => (
          <button className={`tile reveal${w.gallery.length ? "" : " empty"}`} key={w.id} onClick={() => w.gallery.length && show(w)} aria-disabled={!w.gallery.length} style={{ "--tone": w.tone } as React.CSSProperties}>
            <div className="art">
              {w.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={w.cover} alt="" />
              ) : (
                <span className="blank mono">Final project — 준비 중</span>
              )}
              <span className="no mono">{String(i + 1).padStart(2, "0")}</span>
              {w.status === "now" && <span className="now mono">● Now</span>}
              {w.status === "next" && <span className="now mono">Next</span>}
              {w.gallery.length ? (
                <span className="open mono">View {w.gallery.length} {w.gallery.some((g) => g.type === "video") ? "media" : "photos"} <i className="arrow" /></span>
              ) : (
                <span className="open soon mono">Media coming soon</span>
              )}
            </div>
            <div className="info">
              <span className="date mono">{w.date}</span>
              <h3>{w.title}</h3>
              <p>{w.sub}</p>
              <div className="tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</div>
            </div>
          </button>
        ))}
      </div>

      {open && m && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={close} data-lenis-prevent>
          <div className="lb-in" onClick={(e) => e.stopPropagation()}>
            <div className="lb-top">
              <span className="mono">{open.date} — {open.title}</span>
              <button className="lb-x mono" onClick={close} aria-label="닫기">Close ✕</button>
            </div>
            <div className="lb-media">
              {m.type === "video" ? (
                <video key={m.src} src={m.src} poster={m.poster} controls autoPlay muted loop playsInline />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.src} src={m.src} alt={m.caption ?? open.title} />
              )}
              {open.gallery.length > 1 && (
                <>
                  <button className="lb-nav prev" onClick={() => step(-1)} aria-label="이전">←</button>
                  <button className="lb-nav next" onClick={() => step(1)} aria-label="다음">→</button>
                </>
              )}
            </div>
            <div className="lb-bot">
              <div>
                <p className="lb-cap">{m.caption ?? open.sub}</p>
                <div className="tags">{open.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </div>
              <div className="lb-thumbs">
                {open.gallery.map((g, i) => (
                  <button key={g.src} className={i === idx ? "on" : ""} onClick={() => setIdx(i)} aria-label={`${i + 1}번째`}
                    ref={(el) => { if (el && i === idx) el.scrollIntoView({ block: "nearest", inline: "nearest" }); }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.type === "video" ? g.poster : g.src} alt="" />
                    {g.type === "video" && <i>▶</i>}
                  </button>
                ))}
                <span className="mono">{idx + 1} / {open.gallery.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
