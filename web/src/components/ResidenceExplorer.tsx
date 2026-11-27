import { useMemo, useState } from 'react'
import facade from '../facade-floors.json'
import { config } from '../config'
import { scrollToId } from '../scroll'
import {
  floorplateImage,
  formatPrice,
  residentialLevels,
  statusLabel,
  typeLabel,
  unitKey,
  unitPolygon,
  type InventoryRow,
  type Status,
  type UnitSpec,
} from '../data'

interface Props {
  inventory: Map<string, InventoryRow> | null
  onViewFromFloor: (level: string, unit: UnitSpec) => void
  onRequestQuote: (level: string, unit: UnitSpec) => void
}

const typesOn = (lv: string) => {
  const fp = residentialLevels.find((r) => r.level === lv)?.fp
  return fp ? [...new Set(fp.units.map((u) => typeLabel[u.type]))].join(' · ') : 'Chưa có bản vẽ'
}

export function ResidenceExplorer({ inventory, onViewFromFloor, onRequestQuote }: Props) {
  const [hover, setHover] = useState<string | null>(null)
  const [level, setLevel] = useState<string | null>(null) // tầng đang chọn (sáng trên tòa)
  const [open, setOpen] = useState(false) // đang xem mặt bằng tầng
  const [unitCode, setUnitCode] = useState<string | null>(null)

  const status = (lv: string, code: string): Status => inventory?.get(unitKey(lv, code))?.status ?? 'unknown'
  const stats = useMemo(() => {
    const m = new Map<string, { avail: number; sold: number; total: number }>()
    for (const r of residentialLevels) {
      if (!r.fp) continue
      let avail = 0,
        sold = 0
      for (const u of r.fp.units) {
        const s = inventory?.get(unitKey(r.level, u.code))?.status
        if (s === 'available') avail++
        if (s === 'sold') sold++
      }
      m.set(r.level, { avail, sold, total: r.fp.units.length })
    }
    return m
  }, [inventory])

  const shown = hover ?? level
  const fp = level ? residentialLevels.find((r) => r.level === level)?.fp ?? null : null
  const unit = fp?.units.find((u) => u.code === unitCode) ?? null
  const inv = unit && level ? inventory?.get(unitKey(level, unit.code)) : undefined

  const pick = (lv: string) => {
    setLevel(lv)
    setUnitCode(null)
    setOpen(true)
  }

  return (
    <section className="rx" id="chon-can" data-theme="dark" aria-labelledby="rx-title">
      <div className="rx__stage">
        <div className="rx__frame" style={{ aspectRatio: `${facade.image[0]} / ${facade.image[1]}` }}>
          <img src="/img/c3-facade.webp" alt="Phối cảnh mặt tiền tòa C3" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="rx__floors" aria-hidden>
            {residentialLevels.map((r) => {
              const poly = (facade.floors as Record<string, number[][]>)[r.level]
              if (!poly) return null
              return (
                <polygon
                  key={r.level}
                  points={poly.map((p) => p.join(',')).join(' ')}
                  className={`rx__floor${r.level === level ? ' is-active' : ''}${r.level === hover ? ' is-hover' : ''}${r.fp ? '' : ' is-off'}`}
                  vectorEffect="non-scaling-stroke"
                  onMouseEnter={() => setHover(r.level)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => r.fp && pick(r.level)}
                />
              )
            })}
          </svg>
        </div>
      </div>
      <div className={`rx__veil${open ? ' is-on' : ''}`} />

      {/* Cột trái: tiêu đề + thông tin tầng */}
      <div className={`rx__intro${open ? ' is-hidden' : ''}`}>
        <p className="eyebrow">
          Căn hộ <i />
        </p>
        <h2 id="rx-title">
          Hai mươi hai tầng.
          <br />
          <em>Mọi mặt bằng.</em>
        </h2>
        <p className="rx__hint">Rê chuột lên tòa · Chọn một tầng</p>
        {shown && (
          <div className="rx__floorinfo">
            <b>TẦNG {shown}</b>
            <span>{typesOn(shown)}</span>
            {stats.get(shown) && inventory && (
              <small>
                {stats.get(shown)!.sold} ĐÃ BÁN · {stats.get(shown)!.avail} CÒN
              </small>
            )}
          </div>
        )}
        <p className="rx__note">Phối cảnh minh họa tòa C3, ghép từ phối cảnh dự án theo số tầng thực tế.</p>
      </div>

      {/* Danh sách tầng bên phải */}
      <nav className="rx__levels" aria-label="Chọn tầng">
        {residentialLevels.map((r) => (
          <button
            key={r.level}
            disabled={!r.fp}
            className={`${r.level === level ? 'is-active' : ''}${r.level === hover ? ' is-hover' : ''}`}
            onMouseEnter={() => setHover(r.level)}
            onMouseLeave={() => setHover(null)}
            onClick={() => pick(r.level)}
            title={r.fp ? undefined : 'Chưa có bản vẽ'}
          >
            <span>{r.level}</span>
          </button>
        ))}
      </nav>

      {/* Mặt bằng tầng */}
      {open && fp && level && (
        <div className="rx__plate" role="dialog" aria-label={`Mặt bằng tầng ${level}`}>
          <div className="rx__platehead">
            <button className="rx__back" onClick={() => setOpen(false)}>
              ← Quay lại tòa nhà
            </button>
            <h3>Tầng {level}</h3>
            <p>{typesOn(level)}</p>
            {stats.get(level) && inventory && (
              <p className="rx__count">
                {stats.get(level)!.sold} đã bán · {stats.get(level)!.avail} còn
                {config.inventoryIsSample && <i> (dữ liệu mẫu)</i>}
              </p>
            )}
          </div>
          <div className="rx__platebox">
            <img src={floorplateImage(fp)} alt={`Mặt bằng tầng ${level}`} />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {fp.units.map((u) => {
                const poly = unitPolygon(fp, u.code)
                if (!poly) return null
                const st = status(level, u.code)
                return (
                  <polygon
                    key={u.code}
                    points={poly.map((p) => p.join(',')).join(' ')}
                    className={`unit is-${st}${unitCode === u.code ? ' is-selected' : ''}`}
                    vectorEffect="non-scaling-stroke"
                    role="button"
                    tabIndex={0}
                    aria-label={`${u.code}, ${typeLabel[u.type]}, ${u.netArea} m², ${statusLabel[st]}`}
                    onClick={() => setUnitCode(u.code)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setUnitCode(u.code)}
                  />
                )
              })}
              {fp.nonSale?.map((n) => {
                const poly = unitPolygon(fp, n.position)
                return poly ? <polygon key={n.position} points={poly.map((p) => p.join(',')).join(' ')} className="unit is-nonsale" /> : null
              })}
            </svg>
            {fp.units.map((u) => {
              const poly = unitPolygon(fp, u.code)
              if (!poly) return null
              const xs = poly.map((p) => p[0]),
                ys = poly.map((p) => p[1])
              const st = status(level, u.code)
              return (
                <span
                  key={u.code}
                  className="rx__tag"
                  style={{ left: `${(Math.min(...xs) + Math.max(...xs)) / 2}%`, top: `${(Math.min(...ys) + Math.max(...ys)) / 2}%` }}
                >
                  {u.code.replace('C3-', '')} <small>{st === 'sold' ? 'ĐÃ BÁN' : st === 'hold' ? 'GIỮ CHỖ' : st === 'available' ? 'CÒN' : ''}</small>
                </span>
              )
            })}
          </div>
          <p className="rx__platecap">Mặt bằng điển hình {fp.label.toLowerCase()} · Hướng Bắc lên trên</p>
        </div>
      )}

      {/* Chi tiết căn */}
      {open && unit && level && (
        <aside className="rx__unit" aria-live="polite">
          <button className="rx__x" onClick={() => setUnitCode(null)} aria-label="Đóng">
            ×
          </button>
          <p className="eyebrow">Tầng {level}</p>
          <h3>{unit.code}</h3>
          <p className="rx__type">{typeLabel[unit.type]}</p>
          <dl>
            <div>
              <dt>Thông thủy</dt>
              <dd>{unit.netArea.toFixed(2).replace('.', ',')} m²</dd>
            </div>
            <div>
              <dt>Tim tường</dt>
              <dd>{unit.grossArea.toFixed(2).replace('.', ',')} m²</dd>
            </div>
            <div>
              <dt>Dãy</dt>
              <dd>Phía {unit.row}</dd>
            </div>
            <div>
              <dt>Trạng thái</dt>
              <dd className={`st is-${inv?.status ?? 'unknown'}`}>{statusLabel[inv?.status ?? 'unknown']}</dd>
            </div>
            {inv?.price != null && (
              <div>
                <dt>Giá tham khảo</dt>
                <dd>
                  {formatPrice(inv.price)}
                  {config.inventoryIsSample && <small> (mẫu)</small>}
                </dd>
              </div>
            )}
          </dl>
          <div className="rx__actions">
            <button className="btn" onClick={() => onViewFromFloor(level, unit)}>
              Xem view từ tầng {level}
            </button>
            <button className="btn btn--solid" disabled={inv?.status === 'sold'} onClick={() => onRequestQuote(level, unit)}>
              {inv?.status === 'sold' ? 'Đã bán' : 'Nhận báo giá căn này'}
            </button>
          </div>
        </aside>
      )}

      <button className="rx__skip" onClick={() => scrollToId('khong-gian')}>
        Tiếp tục, không khám phá
        <i>↓</i>
      </button>
    </section>
  )
}
