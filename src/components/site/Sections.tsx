import { experience, log, profile, tools } from "@/data/site";

export function Tools() {
  const rep = (a: string[], n: number) => Array.from({ length: n }, () => a).flat();
  return (
    <section className="tools" aria-label="쓰는 기술">
      <div className="tools-row">
        <span className="label">Learning with <i className="arrow" /></span>
        <div className="marquee">
          {rep(tools, 2).map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>
    </section>
  );
}

/** Alche식: 밝은 격자 + 검은 하이라이트 글자 + 외곽선 큰 단어 */
export function Experience() {
  return (
    <section className="exp" id="experience">
      <span className="outline" aria-hidden="true">THEN/NOW</span>
      {[[8, 12], [34, 30], [62, 18], [88, 40], [20, 70], [76, 78]].map(([x, y], i) => (
        <i key={i} className="plus" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true" />
      ))}
      <span className="label">Experience <i className="arrow" /></span>
      <div className="intro reveal">
        <span className="hl">로봇 이전에, 반복되는 일을 직접 했습니다.</span>
        <br />
        <span className="hl">그때 겪은 일이 지금 만드는 것이 됐어요.</span>
      </div>
      <div className="rows">
        {experience.map((e) => (
          <div className="row reveal" key={e.where}>
            <span className="when">{e.period} · {e.where}</span>
            <span className="then">{e.then}</span>
            <span className="now">{e.now}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Stokt식 수상 목록 → 작업 기록 표 */
export function Log() {
  return (
    <section className="log" aria-labelledby="log-h">
      <div className="head">
        <span className="label">Log <i className="arrow" /></span>
        <h2 className="h-section reveal" id="log-h">We don&rsquo;t chase awards. Yet.</h2>
        <div className="sub">*Just shipping</div>
      </div>
      <table>
        <thead><tr><th>Item</th><th>Kind</th><th>Where</th><th>Year</th></tr></thead>
        <tbody>
          {log.map((r) => (
            <tr key={r.item}><td>{r.item}</td><td>{r.kind}</td><td>{r.where}</td><td>{r.year}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Cta() {
  return (
    <section className="cta" id="contact">
      <span className="label">Seriously <i className="arrow" /></span>
      <h2 className="reveal">Let&rsquo;s build<br />something that moves<span className="dot" aria-hidden="true" /></h2>
      <a className="pill pill--dark" href={`mailto:${profile.email}`}>Reach out <i className="arrow" /></a>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <div className="big">{profile.name} · {profile.nameKo}</div>
        <div className="small">Seoul — Korea<br />{profile.email}</div>
      </div>
      <div>
        <h4>Index</h4>
        <ul><li><a href="#top">Top</a></li><li><a href="#work">Work</a></li><li><a href="#experience">Experience</a></li><li><a href="#about">About</a></li></ul>
      </div>
      <div>
        <h4>Study</h4>
        <ul><li><a href={profile.wiki}>Robotics Study Wiki ↗</a></li><li><a href={profile.github}>GitHub ↗</a></li></ul>
      </div>
      <div>
        <h4>Now</h4>
        <ul><li>OMX imitation learning</li><li>Isaac Sim 5.1</li></ul>
      </div>
      <div className="copy"><span>© 2026 {profile.name}</span><span>Built with Next.js · three.js</span></div>
    </footer>
  );
}
