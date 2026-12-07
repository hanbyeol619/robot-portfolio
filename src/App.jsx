import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { profile } from './data/profile'
import { projects } from './data/projects'
import ProjectPanel from './components/ProjectPanel'
import { Media, Schematic, Tilt, coverOf, isVideo } from './components/Media'

const HeroCanvas = lazy(() => import('./three/Hero'))

const pad = (n) => String(n).padStart(2, '0')
const scrollTo = (id) => (e) => {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const NAV = [
  ['work', 'Work'],
  ['activity', 'Activity'],
  ['about-me', 'About'],
  ['contact', 'Contact'],
]

export default function App() {
  const [open, setOpen] = useState(null)
  const [photo, setPhoto] = useState(null)
  const heroRef = useRef(null)
  const progress = useRef(0)

  // 스크롤 → 첫 화면 진행도 (3D 카메라가 따라 움직여요)
  useEffect(() => {
    const onScroll = () => {
      const el = heroRef.current
      if (!el) return
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight)))
      progress.current = p
      el.style.setProperty('--p', p.toFixed(4))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // 주소 #main, #arm … 으로 바로 열기
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1)
      setOpen(projects.some((p) => p.id === id) ? id : null)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open || photo ? 'hidden' : ''
  }, [open, photo])

  useEffect(() => {
    if (!photo) return
    const onKey = (e) => {
      if (e.key === 'Escape') setPhoto(null)
      if (e.key === 'ArrowRight') setPhoto((p) => ({ ...p, i: (p.i + 1) % p.list.length }))
      if (e.key === 'ArrowLeft') setPhoto((p) => ({ ...p, i: (p.i - 1 + p.list.length) % p.list.length }))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [photo])

  const openProject = useCallback((id) => {
    if (window.location.hash !== `#${id}`) window.location.hash = id
    setOpen(id)
  }, [])
  const close = useCallback(() => {
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setOpen(null)
  }, [])
  const nav = useCallback(
    (dir) => {
      const i = projects.findIndex((p) => p.id === open)
      openProject(projects[(i + dir + projects.length) % projects.length].id)
    },
    [open, openProject]
  )

  const current = projects.find((p) => p.id === open)
  const hasActivity = profile.activities?.length > 0
  const navItems = NAV.filter(([id]) => id !== 'activity' || hasActivity)

  return (
    <>
      <header className="site-header">
        <a href="#top" className="logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
          <b>{profile.nameEn}</b>
          <span className="mono">Robotics Portfolio</span>
        </a>
        <nav aria-label="메뉴">
          {navItems.map(([id, label], i) => (
            <a key={id} href={`#${id}`} onClick={scrollTo(id)}>
              <span className="mono">{pad(i + 1)}</span>{label}
            </a>
          ))}
        </nav>
      </header>

      <main>
        {/* ── 첫 화면 ── */}
        <section className="hero" id="top" ref={heroRef}>
          {profile.heroVideo ? (
            <video className="hero-canvas hero-video" src={profile.heroVideo} autoPlay muted loop playsInline />
          ) : (
            <Suspense fallback={<div className="hero-canvas" />}>
              <HeroCanvas progress={progress} />
            </Suspense>
          )}
          <div className="hero-overlay wrap">
            <div className="hero-head">
              <p className="mono">Portfolio / {profile.year}</p>
              <h1>
                <span className="hero-ko">{profile.name}</span>
                <span className="hero-en">{profile.nameEn}</span>
              </h1>
              <p className="hero-role">{profile.role}</p>
            </div>
            <div className="hero-body">
              <p className="hero-intro">{profile.intro}</p>
              {profile.specs?.length > 0 && (
                <dl className="specs">
                  {profile.specs.map(([k, v]) => (
                    <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
              )}
            </div>
            <p className="hero-hud mono" aria-hidden="true">
              <span>Live · Pick &amp; Place</span>
              <span>Scroll ↓</span>
            </p>
          </div>
        </section>

        {/* ── 원칙 ── */}
        {profile.beliefs?.length > 0 && (
          <section className="principles wrap" aria-label="일하는 원칙">
            {profile.beliefs.map((b, i) => (
              <p key={b}><span className="mono">P{pad(i + 1)}</span>{b}</p>
            ))}
          </section>
        )}

        {/* ── 프로젝트 ── */}
        <section id="work" className="block wrap">
          <SectionHead n={1} label="Selected Work" title="하나씩 배우고, 하나로 잇습니다">
            로봇팔, 자율주행, 모방학습을 각각 익히고 그 기술을 하나의 로봇으로 통합하는 과정입니다. 항목을 누르면 작업 과정과 사진, 영상을 볼 수 있습니다.
          </SectionHead>
          <ol className="index">
            {projects.map((p, i) => (
              <ProjectRow key={p.id} p={p} i={i} onOpen={openProject} />
            ))}
          </ol>
        </section>

        {/* ── 활동 ── */}
        {hasActivity && (
          <section id="activity" className="block wrap">
            <SectionHead n={2} label="Activity" title="배우러 간 자리들" />
            {profile.activities.map((a) => (
              <article key={a.title} className="act">
                <div className="act-head">
                  <p className="mono">{[a.date, a.place].filter(Boolean).join(' — ')}</p>
                  <h3>{a.title}</h3>
                  <p className="act-desc">{a.desc}</p>
                  {a.highlights?.length > 0 && (
                    <ol className="numbered">{a.highlights.map((h) => <li key={h}>{h}</li>)}</ol>
                  )}
                  {a.takeaway && <p className="act-take">{a.takeaway}</p>}
                </div>
                <ActivityPhotos a={a} onOpen={(list, i) => setPhoto({ list, i })} />
              </article>
            ))}
          </section>
        )}

        {/* ── 소개 ── */}
        <section id="about-me" className="block wrap">
          <SectionHead n={hasActivity ? 3 : 2} label="About" title="불편한 걸 보면 고치고 싶어지는 사람" />
          <div className="about-grid">
            <div className="about-text">
              {profile.about.map((t, i) => <p key={i}>{t}</p>)}
            </div>
            <div className="about-side">
              <p className="mono">Background &amp; Skills</p>
              <ul className="spec-list">
                {profile.strengths.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* ── 연락 ── */}
        <section id="contact" className="block wrap contact">
          <SectionHead n={hasActivity ? 4 : 3} label="Contact" title="사람에게 이로운 것을 함께 만들어요" />
          <div className="contact-rows">
            {profile.email && <ContactRow k="Email" v={profile.email} copy />}
            {profile.github && <ContactRow k="GitHub" v={profile.github.replace(/^https?:\/\//, '')} href={profile.github} />}
            {profile.notion && <ContactRow k="Notion" v={profile.notionLabel || 'Notion'} href={profile.notion} />}
            {profile.blog && <ContactRow k="Blog" v={profile.blog.replace(/^https?:\/\//, '')} href={profile.blog} />}
            {!profile.email && !profile.github && !profile.blog && !profile.notion && (
              <p className="muted">연락처는 src/data/profile.js 에서 채울 수 있어요.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="foot wrap mono">
        <span>© {profile.year} {profile.nameEn}</span>
        <span>Seoul, KR</span>
      </footer>

      {photo && <Lightbox photo={photo} setPhoto={setPhoto} />}

      {current && (
        <ProjectPanel
          project={current}
          index={projects.indexOf(current)}
          total={projects.length}
          onClose={close}
          onNav={nav}
        />
      )}
    </>
  )
}

function SectionHead({ n, label, title, children }) {
  return (
    <header className="section-head">
      <p className="mono"><span className="accent">{pad(n)}</span> — {label}</p>
      <h2>{title}</h2>
      {children && <p className="section-lead">{children}</p>}
    </header>
  )
}

function ProjectRow({ p, i, onOpen }) {
  const cover = coverOf(p)
  return (
    <li className={`row ${i === 0 ? 'row-main' : ''}`}>
      <button className="row-hit" onClick={() => onOpen(p.id)} aria-label={`${p.title} 자세히 보기`} />
      <div className="row-id mono">
        <span className="row-n">{pad(i)}</span>
        <span>{p.code}</span>
        {i === 0 && <span className="status">Main</span>}
        {p.status === 'planned' && <span className="status planned">Planned</span>}
        {p.status === 'progress' && <span className="status live">In Progress</span>}
      </div>
      <div className="row-text">
        <p className="mono muted">{p.label}</p>
        <h3>{p.title}</h3>
        <p className="row-sub">{p.subtitle}</p>
        <p className="row-tags mono">{p.tags.join('  /  ')}</p>
        <span className="row-more mono">View case →</span>
      </div>
      <Tilt className="row-media frame">
        {cover ? <Media src={cover} alt="" /> : <Schematic steps={p.diagram} />}
      </Tilt>
    </li>
  )
}

function ContactRow({ k, v, href, copy }) {
  const [done, setDone] = useState(false)
  return (
    <div className="contact-row">
      <span className="mono">{k}</span>
      {href ? <a href={href} target="_blank" rel="noreferrer">{v} <i aria-hidden="true">↗</i></a> : <span className="big">{v}</span>}
      {copy && (
        <button
          className="copy mono"
          onClick={() =>
            navigator.clipboard?.writeText(v).then(() => { setDone(true); setTimeout(() => setDone(false), 1600) }).catch(() => {})
          }
        >
          {done ? 'Copied' : 'Copy'}
        </button>
      )}
    </div>
  )
}

function ActivityPhotos({ a, onOpen }) {
  const groups = a.groups?.length ? a.groups : [{ name: '사진', photos: a.photos || [] }]
  const [tab, setTab] = useState(0)
  const [all, setAll] = useState(false)
  const total = groups.reduce((n, g) => n + g.photos.length, 0)
  if (!total) return <div className="empty mono">Photos coming soon</div>
  const list = groups[tab].photos
  const LIMIT = 7
  const shown = all ? list : list.slice(0, LIMIT)
  return (
    <div className="act-gallery">
      {groups.length > 1 && (
        <div className="tabs" role="tablist" aria-label="사진 묶음">
          {groups.map((g, i) => (
            <button key={g.name} role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => { setTab(i); setAll(false) }}>
              {g.name} <span className="mono">{pad(g.photos.length)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="act-photos">
        {shown.map((ph, i) => (
          <button key={ph.src} className={`act-photo ${i === 0 ? 'first' : ''}`} onClick={() => onOpen(list, i)} aria-label={`사진 크게 보기: ${ph.caption || a.title}`}>
            {isVideo(ph.src) ? (
              <>
                <video src={ph.src} poster={ph.poster} muted loop playsInline autoPlay preload="metadata" />
                <i className="play-badge mono" aria-hidden="true">Video</i>
              </>
            ) : (
              <img src={ph.src} alt={ph.caption || a.title} loading="lazy" />
            )}
            {ph.caption && <span>{ph.caption}</span>}
          </button>
        ))}
      </div>
      {list.length > LIMIT && (
        <button className="text-btn mono" onClick={() => setAll((v) => !v)}>
          {all ? '— Collapse' : `+ ${list.length - LIMIT} more`}
        </button>
      )}
    </div>
  )
}

function Lightbox({ photo, setPhoto }) {
  const ph = photo.list[photo.i]
  const go = (d) => (e) => {
    e.stopPropagation()
    setPhoto((p) => ({ ...p, i: (p.i + d + p.list.length) % p.list.length }))
  }
  return (
    <div className="lightbox" role="dialog" aria-label="사진 크게 보기" onClick={() => setPhoto(null)}>
      {isVideo(ph.src) ? (
        <video key={ph.src} src={ph.src} poster={ph.poster} controls autoPlay muted loop playsInline onClick={(e) => e.stopPropagation()} />
      ) : (
        <img src={ph.src} alt={ph.caption || ''} onClick={(e) => e.stopPropagation()} />
      )}
      <p><span className="mono">{pad(photo.i + 1)} / {pad(photo.list.length)}</span>{ph.caption}</p>
      <button className="lb-nav lb-prev mono" onClick={go(-1)} aria-label="이전 사진">←</button>
      <button className="lb-nav lb-next mono" onClick={go(1)} aria-label="다음 사진">→</button>
      <button className="lb-close mono" onClick={() => setPhoto(null)} aria-label="닫기">Close ✕</button>
    </div>
  )
}
