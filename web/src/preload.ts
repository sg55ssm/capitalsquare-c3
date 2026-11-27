export const ASSETS = {
  cloudA: '/seq/cloud-a.webp',
  cloudB: '/seq/cloud-b.webp',
  sky: '/seq/sky-day.webp',
  aerial: '/img/aerial.webp',
  cam3day: '/img/cam3day.webp',
  why: '/img/why-danang.webp',
  facade: '/img/c3-facade.webp',
}

const cache = new Map<string, HTMLImageElement>()

export function getImage(src: string) {
  return cache.get(src)
}

/** Tải trước ảnh cho chuỗi mở đầu, báo tiến độ 0..1 */
export function preload(srcs: string[], onProgress: (p: number) => void): Promise<void> {
  let done = 0
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.decoding = 'async'
          img.onload = img.onerror = () => {
            cache.set(src, img)
            done++
            onProgress(done / srcs.length)
            resolve()
          }
          img.src = src
        }),
    ),
  ).then(() => undefined)
}
