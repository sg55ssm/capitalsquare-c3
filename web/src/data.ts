import raw from './c3-residences.json'
import polygons from './polygons.json'
import { config } from './config'

export type UnitType = '1BR' | '2BR' | '2BR+1' | '3BR'
export type Status = 'available' | 'sold' | 'hold' | 'unknown'

export interface UnitSpec {
  code: string
  type: UnitType
  netArea: number
  grossArea: number
  row: string
}
export interface Floorplate {
  id: string
  label: string
  levels: string[]
  image: string
  units: UnitSpec[]
  nonSale?: { position: string; label: string; netArea: number; grossArea: number }[]
  notes?: string
}
export interface InventoryRow {
  status: Status
  price?: number
}

export const project = raw.project
export const floorplates = raw.floorplates as Floorplate[]

const fpImage: Record<string, string> = {
  'fp-t05-09': '/c3/t05-09.webp',
  'fp-t10-25': '/c3/t10-25.webp',
  'fp-t12a': '/c3/t12a.webp',
}
const fpPoly: Record<string, Record<string, number[][]>> = {
  'fp-t05-09': polygons['t05-09'],
  'fp-t10-25': polygons['t10-25'],
  'fp-t12a': polygons['t12a'],
}
export const floorplateImage = (fp: Floorplate) => fpImage[fp.id]
export const unitPolygon = (fp: Floorplate, code: string) => fpPoly[fp.id]?.[code.replace('C3-', '')]

/** Tầng ở, từ cao xuống thấp. Tầng 26 chưa có bản vẽ. */
export const residentialLevels: { level: string; fp: Floorplate | null }[] = (() => {
  const order = ['26', ...Array.from({ length: 21 }, (_, i) => String(25 - i))]
  const res: { level: string; fp: Floorplate | null }[] = []
  for (const lv of order) {
    if (lv === '13') {
      res.push({ level: '12A', fp: floorplates.find((f) => f.levels.includes('12A'))! })
      continue
    }
    res.push({ level: lv, fp: floorplates.find((f) => f.levels.includes(lv)) ?? null })
  }
  return res.filter((r) => Number(r.level.replace('A', '')) >= 5)
})()

export const levelNumber = (lv: string) => (lv === '12A' ? 13 : Number(lv))

export const typeLabel: Record<UnitType, string> = {
  '1BR': '1 phòng ngủ',
  '2BR': '2 phòng ngủ',
  '2BR+1': '2 phòng ngủ + 1',
  '3BR': '3 phòng ngủ',
}

export const unitKey = (level: string, code: string) => `${level}|${code}`

/** Đọc CSV bảng hàng: code,level,status,price */
export async function loadInventory(): Promise<Map<string, InventoryRow>> {
  const map = new Map<string, InventoryRow>()
  const res = await fetch(config.inventoryCsv, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Không tải được bảng hàng (${res.status})`)
  const text = await res.text()
  const lines = text.trim().split(/\r?\n/)
  const head = lines.shift()!.split(',').map((h) => h.trim().toLowerCase())
  const iCode = head.indexOf('code'),
    iLevel = head.indexOf('level'),
    iStatus = head.indexOf('status'),
    iPrice = head.indexOf('price')
  for (const line of lines) {
    const c = line.split(',').map((s) => s.trim())
    const st = (c[iStatus] || 'unknown').toLowerCase() as Status
    map.set(unitKey(c[iLevel], c[iCode]), {
      status: ['available', 'sold', 'hold'].includes(st) ? st : 'unknown',
      price: iPrice >= 0 && c[iPrice] ? Number(c[iPrice]) : undefined,
    })
  }
  return map
}

export const statusLabel: Record<Status, string> = {
  available: 'Còn hàng',
  sold: 'Đã bán',
  hold: 'Đang giữ chỗ',
  unknown: 'Đang cập nhật',
}

export const formatPrice = (trieu?: number) =>
  trieu == null ? '' : trieu >= 1000 ? `${(trieu / 1000).toFixed(2).replace('.', ',')} tỷ` : `${trieu} triệu`
