import { useEffect, useState } from 'react'
import { scrollToId, scrollToTop } from '../scroll'

const CHAPTERS = [
  { id: 'mo-dau', label: 'Mở đầu' },
  { id: 'chon-can', label: 'Chọn căn hộ' },
  { id: 'khong-gian', label: 'Bước vào căn hộ' },
  { id: 'tien-ich', label: 'Mười hai tiện ích' },
  { id: 'thu-thai', label: 'Thư thái & khỏe mạnh' },
  { id: 'ho-boi', label: 'Bên làn nước' },
  { id: 'tren-cao', label: 'Trên cao' },
  { id: 'gia-dinh', label: 'Cho mọi thế hệ' },
  { id: 've-nha', label: 'Cảm giác về nhà' },
  { id: 'tien-nghi', label: 'Tiện nghi căn hộ' },
  { id: 'vi-tri', label: 'Kết nối' },
  { id: 'ban-do', label: 'Bản đồ tiện ích' },
  { id: 'lien-he', label: 'Liên hệ' },
]

const go = (id: string) => scrollToId(id)

/** Khung cố định như web mẫu: logo · CÁC CHƯƠNG · LIÊN HỆ, thanh tiến độ trái, số chương phải */
export function Chrome() {
  const [open, setOpen] = useState(false)
  const [light, setLight] = useState(false)
  const [progress, setProgress] = useState(0)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - innerHeight
      setProgress(h > 0 ? scrollY / h : 0)
      // màu chữ theo nền dưới thanh trên cùng
      const under = document.elementsFromPoint(innerWidth / 2, 40).find((e) => e.closest('[data-theme]'))
      setLight(under?.closest('[data-theme]')?.getAttribute('data-theme') === 'light')
      // chương đang xem
      let cur = 0
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id)
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.5) cur = i
      })
      setIdx(cur)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    tick()
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const tone = light ? ' on-light' : ''
  return (
    <>
      <header className={`chrome-head${tone}`}>
        <a href="#mo-dau" className="brand" onClick={(e) => (e.preventDefault(), scrollToTop())}>
          <b>Capital Square</b>
          <small>Tòa C3</small>
        </a>
        <div className="chrome-right">
          <button onClick={() => setOpen(true)} aria-expanded={open}>
            <span className="hide-sm">Các chương</span>
            <span className="burger" aria-hidden>
              <i />
              <i />
            </span>
          </button>
          <a href="#lien-he" onClick={(e) => (e.preventDefault(), go('lien-he'))}>
            Liên hệ <span aria-hidden>↗</span>
          </a>
        </div>
      </header>

      <aside className={`chrome-rail${tone}`} aria-hidden>
        <span>{String(Math.round(progress * 100)).padStart(2, '0')}</span>
        <span className="chrome-rail__track">
          <i style={{ height: `${progress * 100}%` }} />
        </span>
        <span className="chrome-rail__word">Cuộn</span>
        <span>↓</span>
      </aside>

      <div className={`chrome-index${tone}`} aria-hidden>
        <span>{String(idx + 1).padStart(2, '0')}</span>
        <i />
        <span>{String(CHAPTERS.length).padStart(2, '0')}</span>
      </div>

      {open && (
        <nav className="menu" aria-label="Các chương">
          <button className="menu__close" onClick={() => setOpen(false)}>
            Đóng ×
          </button>
          <ol>
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    setOpen(false)
                    setTimeout(() => go(c.id), 60)
                  }}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {c.label}
                </a>
              </li>
            ))}
          </ol>
          <div className="menu__aside">
            <p>Capital Square Đà Nẵng · Tòa C3</p>
            <p>Mặt tiền Trần Hưng Đạo, bên sông Hàn.</p>
          </div>
        </nav>
      )}
    </>
  )
}
