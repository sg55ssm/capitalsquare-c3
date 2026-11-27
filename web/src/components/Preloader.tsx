import { useEffect, useState } from 'react'

/** Màn chờ: vẽ nét tòa tháp C3 + tiến độ tải */
export function Preloader({ progress, done }: { progress: number; done: boolean }) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setHidden(true), 1100)
    return () => clearTimeout(t)
  }, [done])
  if (hidden) return null
  return (
    <div className={`preloader${done ? ' is-done' : ''}`} aria-live="polite">
      <div className="preloader__top">
        <span>Capital Square</span>
        <span>{Math.round(progress * 100)}%</span>
      </div>
      <svg className="preloader__art" viewBox="0 0 200 240" aria-hidden>
        {/* đường chân trời */}
        <path d="M20 220 H180" />
        {/* khối đế */}
        <path d="M48 220 V196 H152 V220" />
        {/* thân tháp */}
        <path d="M68 196 V58 L84 42 H116 L132 58 V196" />
        {/* các tầng */}
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} className="thin" d={`M68 ${70 + i * 12.5} H132`} />
        ))}
        <path className="thin" d="M100 42 V196" />
      </svg>
      <div className="preloader__name">
        <b>TÒA C3</b>
        <span>Capital Square · Đà Nẵng</span>
      </div>
      <div className="preloader__bar">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}
