import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Preloader } from './components/Preloader'
import { Chrome } from './components/Chrome'
import { FlySequence } from './components/FlySequence'
import { ResidenceExplorer } from './components/ResidenceExplorer'
import { FloorView } from './components/FloorView'
import { Rooms } from './components/Rooms'
import { AmenityIndex, Wellness, Water, SkyTerrace, Family, Home, Essentials, Connected, AmenityMap } from './components/Chapters'
import { Contact, Finale } from './components/Contact'
import { config } from './config'
import { ASSETS, preload } from './preload'
import { loadInventory, type InventoryRow, type UnitSpec } from './data'
import { scrollToId } from './scroll'

export default function App() {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [inventory, setInventory] = useState<Map<string, InventoryRow> | null>(null)
  const [view, setView] = useState<{ level: string; unit: UnitSpec | null } | null>(null)
  const [interest, setInterest] = useState('')

  useEffect(() => {
    preload(Object.values(ASSETS), setProgress).then(() => setReady(true))
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = ready ? '' : 'hidden'
    if (!ready) return
    requestAnimationFrame(() => ScrollTrigger.refresh())
    // hiệu ứng hiện dần khi cuộn tới
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    const t = setTimeout(() => document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el)), 100)
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => {
      clearTimeout(t)
      io.disconnect()
      window.removeEventListener('load', onLoad)
    }
  }, [ready])

  useEffect(() => {
    let alive = true
    const load = () => loadInventory().then((m) => alive && setInventory(m)).catch(() => {})
    load()
    const t = config.inventoryRefreshSec ? setInterval(load, config.inventoryRefreshSec * 1000) : undefined
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])

  const closeView = useCallback(() => setView(null), [])

  return (
    <>
      <Preloader progress={progress} done={ready} />
      {ready && (
        <>
          <Chrome />
          <main>
            <FlySequence />
            <ResidenceExplorer
              inventory={inventory}
              onViewFromFloor={(level, unit) => setView({ level, unit })}
              onRequestQuote={(level, unit) => {
                setInterest(`Tầng ${level} · ${unit.code}`)
                scrollToId('lien-he')
              }}
            />
            <Rooms />
            <AmenityIndex />
            <Wellness />
            <Water />
            <SkyTerrace />
            <Family />
            <Home />
            <Essentials />
            <Connected />
            <AmenityMap />
            <Finale />
            <Contact interest={interest} />
          </main>
          {view && <FloorView level={view.level} unit={view.unit} onClose={closeView} />}
        </>
      )}
    </>
  )
}
