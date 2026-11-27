import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToId } from '../scroll'

gsap.registerPlugin(ScrollTrigger)

const A = (n: string) => `/img/am/${n}.webp`
const Eyebrow = ({ n, t }: { n: string; t: string }) => (
  <p className="eyebrow">
    <b>{n}</b>
    <i />
    {t}
  </p>
)

/* ---------- 01 · Mười hai tiện ích ---------- */
const AMENITIES = [
  { t: 'Hồ bơi tràn bờ', k: 'Thư giãn', s: 'Làn nước xanh giữa khu vườn nhiệt đới.', img: 'pool' },
  { t: 'Hồ bơi trẻ em', k: 'Gia đình', s: 'Cầu trượt và hồ nông cho các bé.', img: 'kidpool' },
  { t: 'Sân phun nước', k: 'Gia đình', s: 'Những tia nước mát cho buổi chiều hè.', img: 'splash' },
  { t: 'Khu vui chơi trẻ em', k: 'Gia đình', s: 'Không gian an toàn để các bé khám phá.', img: 'playground' },
  { t: 'Gym ngoài trời', k: 'Vận động', s: 'Tập luyện giữa cây xanh và gió sông.', img: 'gym' },
  { t: 'Sân thể thao', k: 'Vận động', s: 'Sân chơi cho những trận đấu cuối tuần.', img: 'courts' },
  { t: 'Đường dạo bộ', k: 'Vận động', s: 'Lối đi rợp bóng cây cho mỗi sáng sớm.', img: 'walk' },
  { t: 'Vườn nội khu', k: 'Thư giãn', s: 'Những khoảng xanh, tách khỏi nhịp phố.', img: 'garden' },
  { t: 'Quảng trường trung tâm', k: 'Kết nối', s: 'Nơi cộng đồng gặp gỡ và sự kiện diễn ra.', img: 'plaza' },
  { t: 'Đường ánh sáng', k: 'Kết nối', s: 'Con đường lung linh khi đêm xuống.', img: 'lightway' },
  { t: 'Phố đi bộ', k: 'Kết nối', s: 'Cà phê, cửa hàng và nhịp sống sôi động.', img: 'pdb' },
  { t: 'Sky bar', k: 'Kết nối', s: 'Ngắm hoàng hôn trên sông Hàn từ trên cao.', img: 'skybar' },
]

export function AmenityIndex() {
  const [on, setOn] = useState(0)
  const items = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <section className="ch light" id="tien-ich" data-theme="light" aria-labelledby="amx-title">
      <div className="ch__head" data-reveal>
        <Eyebrow n="01" t="Bộ sưu tập tiện ích" />
        <h2 id="amx-title">
          Mười hai cách
          <br />
          <em>tận hưởng một ngày.</em>
        </h2>
        <p className="lead">Tiện ích nội khu của quần thể Capital Square, ngay quanh tòa C3.</p>
      </div>
      <div className="amx__body">
        <div className="amx__media">
          {AMENITIES.map((a, i) => (
            <img key={a.img} src={A(a.img)} alt={a.t} loading="lazy" className={i === on ? 'is-on' : ''} />
          ))}
        </div>
        <ol className="amx__list">
          {AMENITIES.map((a, i) => (
            <li key={a.t} ref={(el) => { items.current[i] = el }} data-i={i} className={i === on ? 'is-on' : ''} onMouseEnter={() => setOn(i)}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="t">{a.t}</span>
              <span className="k">{a.k}</span>
              <span className="s">{a.s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="amx__foot">
        <span>12 tiện ích · Nội khu Capital Square</span>
        <button className="link-arrow" onClick={() => scrollToId('thu-thai')}>
          Khám phá nhịp sống ↗
        </button>
      </div>
    </section>
  )
}

/* ---------- 02 · Thư thái & khỏe mạnh (cuộn ngang) ---------- */
const PANELS = [
  { img: 'garden', cap: '01 / Vườn nội khu', h: ['Nghệ thuật', 'tĩnh lặng.'], p: 'Những lối vườn xanh, tách khỏi nhịp phố ồn ào.', nav: 'Tĩnh lặng' },
  { img: 'pool2', cap: '02 / Hồ bơi', h: ['Tìm lại', 'cân bằng.'], p: 'Một chút chuyển động, một khoảnh khắc thư thái.', nav: 'Cân bằng' },
  { img: 'gym', cap: '03 / Gym ngoài trời', h: ['Khỏe hơn', 'mỗi ngày.'], p: 'Tập luyện dưới bầu trời, giữa gió sông Hàn.', nav: 'Vận động' },
  { img: 'walk', cap: '04 / Đường dạo bộ', h: ['Chậm lại', 'dưới tán cây.'], p: 'Những buổi sáng bắt đầu bằng một vòng dạo.', nav: 'Chậm lại' },
  { img: 'lightway', cap: '05 / Đường ánh sáng', h: ['Khi đêm', 'lung linh.'], p: 'Con đường ánh sáng dẫn bạn về nhà.', nav: 'Về đêm' },
]

export function Wellness() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(0)
  useEffect(() => {
    const el = root.current!,
      tr = track.current!
    const ctx = gsap.context(() => {
      const dist = () => tr.scrollWidth - innerWidth
      gsap.to(tr, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (s) => setCur(Math.min(PANELS.length - 1, Math.round(s.progress * (PANELS.length - 1)))),
        },
      })
    }, el)
    return () => ctx.revert()
  }, [])
  return (
    <section className="hz light" id="thu-thai" data-theme="light" ref={root} aria-label="Thư thái và khỏe mạnh">
      <div className="hz__top">
        <span>02 — Thư thái &amp; khỏe mạnh</span>
        <span>Bộ sưu tập Capital Square · 01 — 05</span>
      </div>
      <div className="hz__track" ref={track}>
        {PANELS.map((p) => (
          <article className="hz__panel" key={p.img}>
            <figure className="hz__arch">
              <img src={A(p.img)} alt={p.cap} loading="lazy" />
              <figcaption>{p.cap}</figcaption>
            </figure>
            <div>
              <h3>
                {p.h[0]}
                <br />
                <em>{p.h[1]}</em>
              </h3>
              <p>{p.p}</p>
              <small>{p.cap}</small>
            </div>
          </article>
        ))}
      </div>
      <div className="hz__nav">
        {PANELS.map((p, i) => (
          <span key={p.nav} className={i === cur ? 'is-on' : ''}>
            {String(i + 1).padStart(2, '0')} {p.nav}
          </span>
        ))}
      </div>
    </section>
  )
}

/* ---------- ảnh tràn có parallax: 03, 04, 08 ---------- */
function useParallax() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const bg = el.querySelector('.full__bg')
    const ctx = gsap.context(() => {
      gsap.fromTo(bg, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, el)
    return () => ctx.revert()
  }, [])
  return ref
}

export function Water() {
  const ref = useParallax()
  return (
    <section className="full" id="ho-boi" data-theme="dark" ref={ref} aria-labelledby="water-title">
      <div className="full__bg" style={{ backgroundImage: `url(${A('pool')})` }} />
      <div className="full__shade" />
      <div data-reveal>
        <Eyebrow n="03" t="Bên làn nước" />
        <h2 id="water-title">
          Không cần làm gì.
          <br />
          <em>Chỉ cần cảm nhận.</em>
        </h2>
      </div>
      <span className="hotspot" style={{ left: '58%', top: '66%' }}>
        <i>+</i> Hồ bơi
      </span>
      <div className="full__bottom">
        <small>Hồ bơi tràn bờ · Nội khu Capital Square</small>
        <small>Niềm vui của những phút dừng lại</small>
      </div>
    </section>
  )
}

export function SkyTerrace() {
  const ref = useParallax()
  return (
    <section className="full" id="tren-cao" data-theme="dark" ref={ref} aria-labelledby="sky-title">
      <div className="full__bg" style={{ backgroundImage: `url(${A('skybar')})` }} />
      <div className="full__shade" />
      <div data-reveal>
        <Eyebrow n="04" t="Trên cao" />
        <h2 id="sky-title">
          Trên cả
          <br />
          <em>thường nhật.</em>
        </h2>
      </div>
      <div className="full__bottom">
        <p>Một bàn cho bạn bè. Một buổi chiều kéo dài bên sông.</p>
        <small>Không gian gặp gỡ. Thời gian kết nối.</small>
      </div>
    </section>
  )
}

/* ---------- 05 · Cho mọi thế hệ ---------- */
export function Family() {
  return (
    <section className="ch light" id="gia-dinh" data-theme="light" aria-labelledby="fam-title">
      <div className="fam">
        <div data-reveal style={{ gridColumn: '1 / -1' }}>
          <Eyebrow n="05" t="Không gian lớn lên" />
          <h2 id="fam-title">
            Cho mọi
            <br />
            <em>thế hệ.</em>
          </h2>
        </div>
        <div className="fam__left">
          <figure className="fam__inset" data-reveal>
            <img src={A('kidpool')} alt="Hồ bơi trẻ em" loading="lazy" />
          </figure>
          <div className="fam__copy" data-reveal>
            <b>Những khoảnh khắc nhỏ. Kỷ niệm lớn.</b>
            <p>Chỗ cho các bé phiêu lưu. Chút thời gian cho bạn.</p>
            <small>Khu vui chơi · Hồ bơi trẻ em · Sân phun nước</small>
          </div>
        </div>
        <figure className="fam__main" data-reveal>
          <img src={A('playground')} alt="Khu vui chơi trẻ em" loading="lazy" />
          <figcaption>Khu vui chơi trẻ em</figcaption>
        </figure>
        <span className="fam__word" aria-hidden>
          bên nhau.
        </span>
      </div>
    </section>
  )
}

/* ---------- 06 · Cảm giác về nhà ---------- */
export function Home() {
  return (
    <section className="ch dark" id="ve-nha" data-theme="dark" aria-labelledby="home-title">
      <div className="ch__head" data-reveal style={{ marginBottom: '3rem' }}>
        <Eyebrow n="06" t="Cảm giác về nhà" />
      </div>
      <div className="home">
        <figure className="home__a" data-reveal>
          <img src="/img/living.webp" alt="Phòng khách căn hộ mẫu" loading="lazy" />
        </figure>
        <figure className="home__b" data-reveal>
          <img src="/img/bedroom.webp" alt="Phòng ngủ căn hộ mẫu" loading="lazy" />
        </figure>
        <h2 id="home-title">
          Sang trọng
          <br />
          <em>khi trở về nhà.</em>
        </h2>
        <div className="home__copy" data-reveal>
          <b>Căn hộ mẫu</b>
          <p>Ánh sáng tự nhiên. Không gian chỉn chu. Một cuộc sống mang dáng hình của bạn.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- 07 · Tiện nghi căn hộ (số liệu từ mặt bằng) ---------- */
const FACTS = [
  { k: 'Diện tích thông thủy', v: '45–120 m²', p: 'Từ căn 1 phòng ngủ gọn gàng đến căn 3 phòng ngủ rộng rãi.' },
  { k: 'Loại căn', v: '4 loại', p: '1PN · 2PN · 2PN+1 · 3PN, cho người trẻ đến gia đình nhiều thế hệ.' },
  { k: 'Mỗi tầng', v: '9–10 căn', p: 'Hai dãy căn hai bên hành lang giữa, lõi thang trung tâm.' },
  { k: 'Tầng ở', v: '22 tầng', p: 'Đặt trên khối đế 4 tầng thương mại và tiện ích.' },
]
export function Essentials() {
  return (
    <section className="ch light" id="tien-nghi" data-theme="light" aria-labelledby="ess-title">
      <div className="ess">
        <div className="ess__intro" data-reveal>
          <div>
            <Eyebrow n="07" t="Tiện nghi căn hộ" />
            <h2 id="ess-title">
              Sống,
              <br />
              <em>trọn vẹn.</em>
            </h2>
          </div>
          <figure>
            <img src="/img/dining.webp" alt="Phòng ăn căn hộ mẫu" loading="lazy" />
          </figure>
          <p>Những chi tiết chỉn chu làm nên một tổ ấm.</p>
        </div>
        <ol className="ess__facts">
          {FACTS.map((f, i) => (
            <li key={f.k} data-reveal>
              <span className="k">
                <span>{String(i + 1).padStart(2, '0')}</span>
                {f.k}
              </span>
              <span className="v">{f.v}</span>
              <p>{f.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- 08 · Kết nối ---------- */
const CONN = [
  { n: '05', u: 'phút', t: 'Biển Mỹ Khê', e: 'Biển' },
  { n: '30', u: 'phút', t: 'Phố cổ Hội An', e: 'Di sản' },
  { n: '02', u: 'cây cầu', t: 'Cầu Rồng · Cầu Sông Hàn', e: 'Bên sông' },
  { n: '04', u: 'tầng', t: 'Vincom liền kề', e: 'Mua sắm' },
]
export function Connected() {
  const ref = useParallax()
  return (
    <section className="full" id="vi-tri" data-theme="dark" ref={ref} aria-labelledby="conn-title">
      <div className="full__bg" style={{ backgroundImage: `url(${A('fireworks')})` }} />
      <div className="full__shade" style={{ background: 'linear-gradient(rgba(9,12,16,.55), rgba(9,12,16,.35) 45%, rgba(9,12,16,.78))' }} />
      <div data-reveal>
        <Eyebrow n="08" t="Trần Hưng Đạo · Đà Nẵng" />
        <h2 id="conn-title">
          Thế giới của bạn.
          <br />
          <em>Trong tầm tay.</em>
        </h2>
      </div>
      <div>
        <div className="placeline">
          <span>Tòa C3</span>
          <i />
          <span>Sông Hàn</span>
          <i />
          <span>Đà Nẵng</span>
        </div>
        <div className="conn">
          {CONN.map((c) => (
            <div key={c.t} data-reveal>
              <b>
                {c.n}
                <small>{c.u.toUpperCase()}</small>
              </b>
              <span>{c.t}</span>
              <em>{c.e}</em>
            </div>
          ))}
        </div>
        <div className="full__bottom" style={{ marginTop: '2.4rem' }}>
          <p>Một cộng đồng kết nối. Một nơi để gọi là nhà.</p>
          <small>Thời gian di chuyển theo tài liệu dự án</small>
        </div>
      </div>
    </section>
  )
}

/* ---------- 09 · Bản đồ tiện ích ---------- */
export function AmenityMap() {
  return (
    <section className="ch light" id="ban-do" data-theme="light" aria-labelledby="map-title">
      <div className="map__head" data-reveal>
        <Eyebrow n="09" t="Bản đồ tiện ích" />
        <h2 id="map-title">
          Mọi tiện ích
          <br />
          <em>quanh bạn.</em>
        </h2>
        <p className="lead">Mặt bằng quần thể Capital Square. Tòa C3 là Tower 2.3.</p>
      </div>
      <figure className="map__fig" data-reveal>
        <img src="/img/masterplan.jpg" alt="Mặt bằng tổng thể Capital Square, có Tower 2.3 (tòa C3)" loading="lazy" />
        <figcaption>Mặt bằng minh họa theo tài liệu dự án</figcaption>
      </figure>
    </section>
  )
}
