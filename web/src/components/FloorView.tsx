import { useEffect, useRef } from 'react'
import { config } from '../config'
import { levelNumber, typeLabel, type UnitSpec } from '../data'

declare global {
  interface Window {
    pannellum?: { viewer: (el: HTMLElement, opts: Record<string, unknown>) => { destroy: () => void } }
  }
}

const PANNELLUM = 'https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6'
let loading: Promise<void> | null = null
function loadPannellum() {
  if (window.pannellum) return Promise.resolve()
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = `${PANNELLUM}/pannellum.css`
    document.head.appendChild(css)
    const s = document.createElement('script')
    s.src = `${PANNELLUM}/pannellum.js`
    s.onload = () => resolve()
    s.onerror = reject
    document.head.appendChild(s)
  })
  return loading
}

/** Hướng nhìn ban đầu theo dãy căn (dãy bắc nhìn lên bắc, dãy nam nhìn xuống nam). Cần hiệu chỉnh theo ảnh thật. */
const yawForRow = (row?: string) => (row === 'nam' ? 180 : 0)

interface Props {
  level: string
  unit: UnitSpec | null
  onClose: () => void
}

export function FloorView({ level, unit, onClose }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const n = levelNumber(level)
  const band = config.floorPanos.find((b) => n >= b.from && n <= b.to)
  const pano = band?.pano ?? null

  useEffect(() => {
    if (!pano || !box.current) return
    let viewer: { destroy: () => void } | null = null
    let cancelled = false
    loadPannellum().then(() => {
      if (cancelled || !box.current || !window.pannellum) return
      viewer = window.pannellum.viewer(box.current, {
        type: 'equirectangular',
        panorama: pano,
        autoLoad: true,
        yaw: yawForRow(unit?.row),
        hfov: 100,
        showControls: true,
      })
    })
    return () => {
      cancelled = true
      viewer?.destroy()
    }
  }, [pano, unit?.row])

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', k)
    }
  }, [onClose])

  return (
    <div className="fv" role="dialog" aria-labelledby="fv-title">
      <div className="fv__head">
        <div>
          <p className="eyebrow">
            View thật theo tầng <i />
          </p>
          <h3 id="fv-title">
            Tầng {level}
            {unit ? <em> · {unit.code}</em> : null}
          </h3>
          <p>{unit ? `${typeLabel[unit.type]}, dãy phía ${unit.row}. Kéo để nhìn quanh 360°.` : 'Kéo để nhìn quanh 360°.'}</p>
        </div>
        <button className="fv__close" onClick={onClose}>
          Đóng ×
        </button>
      </div>
      {pano ? (
        <div className="fv__pano">
          <div ref={box} style={{ width: '100%', height: '100%' }} />
        </div>
      ) : (
        <iframe src={config.demoPanoEmbed} title="Ảnh 360 flycam khu vực dự án" allow="fullscreen; gyroscope; accelerometer" />
      )}
      {!pano && (
        <p className="notice">
          Demo: ảnh flycam 360° toàn khu hiện có. Bản chính thức dùng ảnh 360 chụp tại vị trí C3, đúng độ cao tầng{' '}
          {band ? `${band.from}–${band.to}` : level}.
        </p>
      )}
    </div>
  )
}
