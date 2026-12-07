import { useEffect, useRef } from 'react'

export const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src || '')

// 목록·패널에 쓸 대표 이미지: cover → 첫 사진 → 영상 미리보기
export function coverOf(p) {
  if (p.cover) return p.cover
  if (p.photos?.length) return p.photos[0].src
  const v = p.videos?.find((v) => v.poster)
  return v ? v.poster : ''
}

export function Media({ src, alt = '', className }) {
  if (!src) return null
  return isVideo(src) ? (
    <video className={className} src={src} autoPlay muted loop playsInline />
  ) : (
    <img className={className} src={src} alt={alt} loading="lazy" />
  )
}

// 사진이 없을 때 보여 주는 시스템 구성도
export function Schematic({ steps = [], note = 'System diagram' }) {
  if (!steps.length) return <div className="schematic"><p className="mono">{note}</p></div>
  return (
    <div className="schematic" aria-label={steps.join(' → ')}>
      <p className="mono">{note}</p>
      <ol>
        {steps.map((s, i) => (
          <li key={s}>
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  )
}

// 마우스를 따라 기울어지는 입체 카드 (부모 .row 위에서 움직여도 반응)
export function Tilt({ className = '', children, max = 7 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const host = el.closest('.row') || el
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5))
      const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5))
      el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`)
      el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
      el.classList.add('tilting')
    }
    const leave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
      el.classList.remove('tilting')
    }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [max])
  return (
    <div className="tilt-stage">
      <div ref={ref} className={`tilt ${className}`}>
        {children}
        <i className="tilt-glare" aria-hidden="true" />
      </div>
    </div>
  )
}
