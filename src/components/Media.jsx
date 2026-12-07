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
