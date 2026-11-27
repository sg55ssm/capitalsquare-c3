import type Lenis from 'lenis'

let lenis: Lenis | null = null
export const setLenis = (l: Lenis) => {
  lenis = l
}

/** Cuộn tới một mục; đi qua Lenis để không bị cuộn mượt "giành" lại vị trí */
export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}
