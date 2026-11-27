import { useEffect, useState } from 'react'
import { scrollToId } from '../scroll'

const ROOMS = [
  { key: 'living', name: 'Phòng khách', go: 'Bước vào', line: 'Nơi cả nhà quây quần, đón nắng sông Hàn.', img: '/img/living.webp' },
  { key: 'dining', name: 'Phòng ăn', go: 'Khám phá phòng ăn', line: 'Bữa tối ấm cúng dưới ánh đèn vàng.', img: '/img/dining.webp' },
  { key: 'bedroom', name: 'Phòng ngủ', go: 'Bước vào', line: 'Khoảng lặng riêng sau một ngày dài.', img: '/img/bedroom.webp' },
  { key: 'bathroom', name: 'Phòng tắm', go: 'Bước vào', line: 'Đá sáng, kính trong, thư thái mỗi sớm.', img: '/img/bathroom.webp' },
]

/** "Bước vào nhịp sống mỗi ngày" — nền kem, thẻ vòm như web mẫu */
export function Rooms() {
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (open === null) return
    document.documentElement.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => ((i ?? 0) + 1) % ROOMS.length)
      if (e.key === 'ArrowLeft') setOpen((i) => ((i ?? 0) + ROOMS.length - 1) % ROOMS.length)
    }
    window.addEventListener('keydown', k)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', k)
    }
  }, [open])

  return (
    <section className="ri" id="khong-gian" data-theme="light" aria-labelledby="ri-title">
      <p className="ri__meta">Tòa C3 · Trần Hưng Đạo, Đà Nẵng</p>
      <div className="ri__head" data-reveal>
        <p className="eyebrow">
          Căn hộ <i />
        </p>
        <h2 id="ri-title">
          Bước vào
          <br />
          <em>nhịp sống mỗi ngày.</em>
        </h2>
        <p className="lead">Bốn không gian, và cuộc sống được vẽ quanh chúng.</p>
      </div>
      <div className="ri__cards">
        {ROOMS.map((r, i) => (
          <button key={r.key} className="ri__card" onClick={() => setOpen(i)} data-reveal style={{ transitionDelay: `${i * 0.08}s` }}>
            <span className="ri__arch">
              <img src={r.img} alt={r.name} loading="lazy" />
              <span className="ri__play" aria-hidden>
                <svg viewBox="0 0 48 48">
                  <path d="M17 13v22l18-11z" />
                </svg>
              </span>
            </span>
            <span className="ri__num">{String(i + 1).padStart(2, '0')}</span>
            <span className="ri__name">{r.name}</span>
            <hr />
            <span className="ri__go">{r.go} →</span>
          </button>
        ))}
      </div>
      <button className="ri__tail" onClick={() => scrollToId('tien-ich')}>
        <i />
        <span className="eyebrow" style={{ margin: 0 }}>
          Tiếp tục
        </span>
        <b>Tiện ích</b>
        <span>↓</span>
      </button>

      {open !== null && (
        <div className="cinema" role="dialog" aria-label={ROOMS[open].name}>
          <img key={open} className="cinema__img" src={ROOMS[open].img} alt={ROOMS[open].name} />
          <div className="cinema__veil" />
          <button className="cinema__back" onClick={() => setOpen(null)}>
            ← Quay lại căn hộ
          </button>
          <div className="cinema__type">
            <p className="eyebrow">
              {String(open + 1).padStart(2, '0')} / {String(ROOMS.length).padStart(2, '0')} <i /> Ảnh thực tế căn hộ mẫu
            </p>
            <h3>{ROOMS[open].name}</h3>
            <p>{ROOMS[open].line}</p>
          </div>
          <div className="cinema__nav">
            <button onClick={() => setOpen((open + ROOMS.length - 1) % ROOMS.length)} aria-label="Phòng trước">
              ←
            </button>
            <button onClick={() => setOpen((open + 1) % ROOMS.length)} aria-label="Phòng sau">
              →
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
