import { useEffect, useRef, useState } from 'react'
import { Media, Schematic, Tilt, coverOf } from './Media'

const pad = (n) => String(n).padStart(2, '0')

function Video({ v }) {
  if (v.type === 'youtube')
    return (
      <div className="video-frame frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${v.id}`}
          title={v.title || '프로젝트 영상'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  return (
    <div className="video-frame frame">
      <video src={v.src} poster={v.poster} controls playsInline preload="metadata" />
    </div>
  )
}

function Part({ n, title, children }) {
  return (
    <section className="part">
      <h3 className="mono"><span className="accent">{pad(n)}</span> {title}</h3>
      <div>{children}</div>
    </section>
  )
}

export default function ProjectPanel({ project, onClose, onNav, index, total }) {
  const closeRef = useRef(null)
  const scrollRef = useRef(null)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    closeRef.current?.focus()
    scrollRef.current?.scrollTo(0, 0)
    setLightbox(null)
  }, [project.id])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') (lightbox !== null ? setLightbox(null) : onClose())
      if (lightbox !== null && e.key === 'ArrowRight') setLightbox((i) => (i + 1) % project.photos.length)
      if (lightbox !== null && e.key === 'ArrowLeft') setLightbox((i) => (i - 1 + project.photos.length) % project.photos.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, onClose, project.photos.length])

  const meta = [
    ['Period', project.period],
    ['Role', project.role],
    ['Team', project.team],
    ['Status', project.status === 'planned' ? '진행 예정' : project.status === 'progress' ? '진행 중' : ''],
  ].filter(([, v]) => v)

  const cover = coverOf(project)
  let n = 0

  return (
    <div className="panel-wrap" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <button className="panel-scrim" aria-label="닫기" onClick={onClose} tabIndex={-1} />
      <aside className="panel" ref={scrollRef}>
        <div className="panel-top mono">
          <span>{pad(index)} / {pad(total - 1)} — {project.code}</span>
          <button ref={closeRef} className="close-btn mono" onClick={onClose} aria-label="닫기">Close ✕</button>
        </div>

        <div className="panel-cover">
          {cover ? <Media src={cover} /> : <Tilt className="panel-tilt" max={10}><Schematic steps={project.diagram} /></Tilt>}
        </div>

        <div className="panel-body">
          <header className="panel-head">
            <p className="mono muted">{project.label}</p>
            <h2 id="panel-title">{project.title}</h2>
            <p className="panel-sub">{project.subtitle}</p>
          </header>

          {project.status === 'planned' && <p className="plan-note">진행 예정인 프로젝트예요. 시작하면 과정과 결과를 이곳에 채워 나갈게요.</p>}

          {meta.length > 0 && (
            <dl className="meta">
              {meta.map(([k, v]) => (
                <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          )}
          <p className="row-tags mono">{project.tags.join('  /  ')}</p>

          <Part n={++n} title="Overview"><p>{project.summary}</p></Part>

          {project.goals.length > 0 && (
            <Part n={++n} title="Goals">
              <ol className="numbered">{project.goals.map((g) => <li key={g}>{g}</li>)}</ol>
            </Part>
          )}

          {project.work.length > 0 && (
            <Part n={++n} title={project.status === 'planned' ? 'Plan' : 'Process'}>
              <div className="work">
                {project.work.map((w) => (
                  <div key={w.title}><h4>{w.title}</h4><p>{w.desc}</p></div>
                ))}
              </div>
            </Part>
          )}

          {project.results.length > 0 && (
            <Part n={++n} title="Results">
              <ol className="numbered">{project.results.map((r) => <li key={r}>{r}</li>)}</ol>
            </Part>
          )}

          <Part n={++n} title="Photos">
            {project.photos.length ? (
              <div className="gallery">
                {project.photos.map((ph, i) => (
                  <button key={ph.src} className="thumb" onClick={() => setLightbox(i)} aria-label={`사진 크게 보기: ${ph.caption || i + 1}`}>
                    <img src={ph.src} alt={ph.caption || ''} loading="lazy" />
                    {ph.caption && <span>{ph.caption}</span>}
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty mono">Photos in preparation</div>
            )}
          </Part>

          <Part n={++n} title="Video">
            {project.videos.length ? (
              <div className="videos">
                {project.videos.map((v, i) => (
                  <figure key={i}>
                    <Video v={v} />
                    {v.title && <figcaption>{v.title}</figcaption>}
                  </figure>
                ))}
              </div>
            ) : (
              <div className="empty mono">Demo video in preparation</div>
            )}
          </Part>

          {project.next?.length > 0 && (
            <Part n={++n} title="Next">
              <ol className="numbered next">{project.next.map((r) => <li key={r}>{r}</li>)}</ol>
            </Part>
          )}

          {project.links.length > 0 && (
            <Part n={++n} title="Links">
              <div className="links">
                {project.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
                ))}
              </div>
            </Part>
          )}

          <nav className="panel-nav mono" aria-label="다른 프로젝트">
            <button onClick={() => onNav(-1)}>← Prev</button>
            <button onClick={() => onNav(1)}>Next →</button>
          </nav>
        </div>
      </aside>

      {lightbox !== null && project.photos[lightbox] && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={project.photos[lightbox].src} alt={project.photos[lightbox].caption || ''} />
          {project.photos[lightbox].caption && <p>{project.photos[lightbox].caption}</p>}
        </div>
      )}
    </div>
  )
}
