import { useEffect, useState, type FormEvent } from 'react'
import { config } from '../config'
import { scrollToId } from '../scroll'

const go = (id: string) => scrollToId(id)

/** Màn kết "Đây là chương tiếp theo của bạn." như web mẫu */
export function Finale() {
  return (
    <section className="finale dark" data-theme="dark" aria-labelledby="finale-line">
      <p className="finale__eyebrow" data-reveal>
        Đây là chương tiếp theo của bạn.
      </p>
      <div className="finale__stage" data-reveal>
        <span className="finale__word" aria-hidden>
          C3
        </span>
        <span className="finale__arch">
          <img src="/img/c3-facade.webp" alt="Tòa C3" loading="lazy" />
        </span>
      </div>
      <h2 className="finale__line" id="finale-line" data-reveal>
        Một nhịp sống khác
        <br />
        <em>bên sông Hàn.</em>
      </h2>
      <div className="finale__cta" data-reveal>
        <button className="btn btn--solid" onClick={() => go('lien-he')}>
          Liên hệ về C3 ↗
        </button>
        <button className="btn" onClick={() => go('chon-can')}>
          Quay lại tòa nhà ↗
        </button>
      </div>
    </section>
  )
}

export function Contact({ interest }: { interest: string }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [unit, setUnit] = useState(interest)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  useEffect(() => setUnit(interest), [interest])
  const phoneOk = /^(0|\+84)\d{9}$/.test(phone.replace(/[\s.]/g, ''))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!phoneOk) return
    setState('sending')
    const lead = { name, phone, unit, project: 'Capital Square C3', ts: new Date().toISOString(), page: location.href }
    try {
      if (config.leadEndpoint) await fetch(config.leadEndpoint, { method: 'POST', mode: 'no-cors', body: JSON.stringify(lead) })
      else console.info('[demo] lead chưa gửi đi vì chưa cấu hình VITE_LEAD_ENDPOINT', lead)
      setState('done')
    } catch {
      setState('error')
    }
  }

  return (
    <section className="closing dark" id="lien-he" data-theme="dark" aria-labelledby="closing-title">
      <div className="closing__inner">
        <div data-reveal>
          <p className="eyebrow">
            Chương tiếp theo <i />
          </p>
          <h2 id="closing-title">
            Hãy cùng nói
            <br />
            <em>về C3.</em>
          </h2>
          <p className="lead">Nhận mặt bằng, bảng giá và tư vấn chọn căn. Chuyên viên sẽ gọi lại cho anh/chị.</p>
          <div className="closing__contact">
            {config.hotline && <a href={`tel:${config.hotline}`}>Hotline {config.hotline}</a>}
            {config.zalo && <a href={`https://zalo.me/${config.zalo}`}>Zalo {config.zalo}</a>}
            {!config.hotline && !config.zalo && <span>Hotline / Zalo: đang cập nhật</span>}
          </div>
        </div>
        {state === 'done' ? (
          <p className="closing__done">
            Cảm ơn {name || 'anh/chị'}. Chúng tôi sẽ liên hệ sớm.
            {!config.leadEndpoint && <small>Demo: chưa cấu hình nơi nhận thông tin.</small>}
          </p>
        ) : (
          <form onSubmit={submit} className="form" data-reveal>
            <label>
              Họ tên
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
            </label>
            <label>
              Số điện thoại
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" required aria-invalid={phone !== '' && !phoneOk} />
              {phone !== '' && !phoneOk && <span className="err">Số điện thoại chưa đúng</span>}
            </label>
            <label>
              Căn quan tâm
              <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Vd. Tầng 15 · C3-05" />
            </label>
            <button className="btn btn--solid" disabled={state === 'sending'} style={{ justifySelf: 'start', marginTop: '0.6rem' }}>
              {state === 'sending' ? 'Đang gửi…' : 'Gửi yêu cầu ↗'}
            </button>
            {state === 'error' && <p className="err">Gửi chưa được, vui lòng thử lại hoặc gọi hotline.</p>}
          </form>
        )}
      </div>
      <footer className="footer">
        <span>© Capital Square Đà Nẵng · Tòa C3</span>
        <span>Hình ảnh minh họa · Thông tin theo công bố chính thức của chủ đầu tư</span>
      </footer>
      {(config.zalo || config.hotline) && (
        <div className="fab">
          {config.zalo && (
            <a className="fab__btn fab__zalo" href={`https://zalo.me/${config.zalo}`} target="_blank" rel="noreferrer">
              Zalo
            </a>
          )}
          {config.hotline && (
            <a className="fab__btn fab__call" href={`tel:${config.hotline}`}>
              Gọi
            </a>
          )}
        </div>
      )}
    </section>
  )
}
