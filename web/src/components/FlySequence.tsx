import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ASSETS, getImage } from '../preload'

gsap.registerPlugin(ScrollTrigger)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const seg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** độ hiện của chữ: hiện dần trong [a, a+f], giữ, mờ dần trong [b-f, b] */
const band = (p: number, a: number, b: number, f = 0.05) => Math.min(seg(p, a, a + f), 1 - seg(p, b - f, b))

/** Vẽ ảnh kiểu object-fit: cover, có zoom quanh điểm (fx, fy) của ảnh */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement | undefined, W: number, H: number, scale = 1, fx = 0.5, fy = 0.5, alpha = 1) {
  if (!img || !img.naturalWidth || alpha <= 0) return
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * scale
  const w = img.naturalWidth * s,
    h = img.naturalHeight * s
  // giữ điểm focus về tâm khi zoom, nhưng không để lộ mép
  let x = W / 2 - fx * w,
    y = H / 2 - fy * h
  x = Math.min(0, Math.max(W - w, x))
  y = Math.min(0, Math.max(H - h, y))
  ctx.globalAlpha = alpha
  ctx.drawImage(img, x, y, w, h)
  ctx.globalAlpha = 1
}

/**
 * Chuỗi mở đầu chạy theo cuộn (vẽ trực tiếp trên canvas, không cần hàng trăm khung ảnh):
 *  1. Trên tầng mây → bay xuyên mây (2 lớp mây parallax)
 *  2. Lộ ra toàn cảnh flycam Đà Nẵng, zoom dần về dự án
 *  3. Chuyển sang phối cảnh ban ngày bên sông Hàn
 */
export function FlySequence() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const txt = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    let W = 0,
      H = 0,
      last = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = cv.clientWidth
      H = cv.clientHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(last)
    }
    const cA = getImage(ASSETS.cloudA),
      cB = getImage(ASSETS.cloudB),
      aerial = getImage(ASSETS.aerial),
      day = getImage(ASSETS.cam3day),
      why = getImage(ASSETS.why),
      facade = getImage(ASSETS.facade)

    function draw(p: number) {
      last = p
      // đoạn đầu nền mây sáng → thanh trên dùng chữ tối
      if (root.current) root.current.dataset.theme = p < 0.12 ? 'light' : 'dark'
      ctx.clearRect(0, 0, W, H)
      // 1. flycam toàn cảnh, zoom vào cụm dự án
      drawCover(ctx, aerial, W, H, lerp(1.0, 2.3, seg(p, 0.02, 0.62)), 0.46, 0.58)
      // sương mù độ cao
      const haze = 0.75 * (1 - seg(p, 0.05, 0.42))
      if (haze > 0) {
        ctx.fillStyle = `rgba(214,228,243,${haze})`
        ctx.fillRect(0, 0, W, H)
      }
      // 2. mây: lớp xa tách chậm, lớp gần lao qua nhanh
      const t = seg(p, 0.0, 0.42)
      drawCover(ctx, cA, W, H, 1 + 3.2 * t * t, 0.5, 0.5, 1 - seg(p, 0.1, 0.4))
      drawCover(ctx, cB, W, H, 1.15 + 7 * t * t, 0.45, 0.55, 1 - seg(p, 0.04, 0.3))
      drawCover(ctx, cA, W, H, 1.6 + 9 * t, 0.6, 0.4, 0.9 * (1 - seg(p, 0.02, 0.2)))
      // 3. phối cảnh ban ngày bên sông
      const d = seg(p, 0.58, 0.68)
      if (d > 0) drawCover(ctx, day, W, H, lerp(1.3, 1.06, seg(p, 0.58, 0.78)), 0.45, 0.48, d)
      // 3b. "Vì sao Đà Nẵng?" — nhìn ra biển và bán đảo Sơn Trà
      const wv = seg(p, 0.72, 0.79)
      if (wv > 0) drawCover(ctx, why, W, H, lerp(1.14, 1.0, seg(p, 0.72, 0.92)), 0.5, 0.45, wv)
      // 4. tiến vào tòa C3 — khung cuối trùng với ảnh ở phần "Khám phá căn hộ"
      const f = seg(p, 0.9, 0.97)
      if (f > 0) drawCover(ctx, facade, W, H, lerp(1.12, 1.0, seg(p, 0.9, 1)), 0.5, 0.5, f)
      // vignette nhẹ
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75)
      g.addColorStop(0, 'rgba(9,12,16,0)')
      g.addColorStop(1, `rgba(9,12,16,${0.35 * (1 - seg(p, 0.9, 1))})`)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      // nền tối bên trái cho đoạn "Vì sao Đà Nẵng?"
      const w = band(p, 0.74, 0.91, 0.04)
      if (w > 0) {
        const lg = ctx.createLinearGradient(0, 0, W * 0.6, 0)
        lg.addColorStop(0, `rgba(9,12,16,${0.72 * w})`)
        lg.addColorStop(1, 'rgba(9,12,16,0)')
        ctx.fillStyle = lg
        ctx.fillRect(0, 0, W, H)
      }

      const set = (k: string, o: number, y = 0) => {
        const el = txt.current[k]
        if (!el) return
        el.style.opacity = String(o)
        el.style.transform = `translate3d(0, ${y}px, 0)`
        el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
      }
      set('intro', 1 - seg(p, 0.03, 0.1), -60 * seg(p, 0.03, 0.1))
      set('rise', band(p, 0.32, 0.56), 40 * (1 - seg(p, 0.32, 0.4)) - 40 * seg(p, 0.5, 0.56))
      set('why', band(p, 0.76, 0.9, 0.04), 40 * (1 - seg(p, 0.76, 0.8)) - 30 * seg(p, 0.86, 0.9))
    }

    resize()
    window.addEventListener('resize', resize)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: reduce ? '+=100%' : '+=600%',
      pin: true,
      scrub: reduce ? false : 0.5,
      onUpdate: (s) => draw(s.progress),
    })
    return () => {
      st.kill()
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section className="fly" id="mo-dau" data-theme="dark" ref={root} aria-label="Giới thiệu dự án">
      <canvas ref={canvas} className="fly__canvas" />
      <div className="fly__txt fly__intro" ref={(e) => { txt.current.intro = e }}>
        <p className="eyebrow">Capital Square · Đà Nẵng</p>
        <h1>
          Tòa <em>C3</em>
        </h1>
        <p className="fly__sub">Tâm điểm sống bên sông Hàn</p>
        <span className="fly__cue">Cuộn để bắt đầu</span>
      </div>
      <div className="fly__txt fly__rise" ref={(e) => { txt.current.rise = e }}>
        <h2>
          SẴN SÀNG
          <br />
          VƯƠN CAO.
        </h2>
        <p className="eyebrow">Tòa C3 · Mặt tiền Trần Hưng Đạo</p>
      </div>
      <div className="fly__txt fly__why" ref={(e) => { txt.current.why = e }}>
        <h2>Vì sao Đà Nẵng?</h2>
        <p>
          Thành phố biển năng động bậc nhất miền Trung.
          <br />
          5 phút ra biển Mỹ Khê, 30 phút đến Hội An, sông Hàn ngay trước nhà.
        </p>
      </div>
    </section>
  )
}
