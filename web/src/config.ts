// Cấu hình dự án — thay các giá trị TODO trước khi chạy thật.
// Có thể ghi đè bằng biến môi trường trong file .env (xem .env.example).

const env = import.meta.env

export const config = {
  /** CSV bảng hàng: Google Sheet → File → Chia sẻ → Publish to web → CSV.
   *  Cột: code,level,status,price  (status: available | sold | hold; price: triệu đồng) */
  inventoryCsv: (env.VITE_INVENTORY_CSV as string) || '/inventory-sample.csv',
  inventoryIsSample: !env.VITE_INVENTORY_CSV,
  /** Tự tải lại bảng hàng mỗi N giây (0 = tắt) */
  inventoryRefreshSec: 60,

  /** Endpoint nhận lead (vd. Google Apps Script Web App). Để trống = chỉ demo. */
  leadEndpoint: (env.VITE_LEAD_ENDPOINT as string) || '',

  /** TODO: số hotline / Zalo thật */
  hotline: (env.VITE_HOTLINE as string) || '',
  zalo: (env.VITE_ZALO as string) || '',

  /** Ảnh 360 view thật theo dải tầng (equirectangular JPG). null = chưa chụp → hiện ảnh flycam demo. */
  floorPanos: [
    { from: 5, to: 9, pano: null as string | null },
    { from: 10, to: 14, pano: null as string | null },
    { from: 15, to: 19, pano: null as string | null },
    { from: 20, to: 26, pano: null as string | null },
  ],
  /** Ảnh 360 flycam hiện có (Momento360) dùng tạm khi chưa có ảnh theo tầng */
  demoPanoEmbed:
    'https://momento360.com/e/u/69b91cf693694101888a56341dd535d1?utm_campaign=embed&utm_source=other&heading=-90.36&pitch=-6.54&field-of-view=75&size=medium&display-plan=false',

  /** File Gaussian Splat căn hộ mẫu (.spz/.ply). null = chưa có. */
  modelUnitSplat: null as string | null,
}
