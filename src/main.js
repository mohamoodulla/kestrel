import './styles/main.css'
import Lenis from 'lenis'
import Swup from 'swup'
import { gsap, ScrollTrigger } from './core/gsap.js'
import { bus } from './core/bus.js'

import './components/Header.js'
import './components/Hero.js'
import './components/Reveal.js'
// Three.js is heavy: load the WebGL gradient as its own chunk, like the reference does.
import('./components/Gradient.js')
import './components/Steps.js'
import './components/Gallery.js'
import './components/Fluids.js'
import './components/Prllx.js'
import './components/Hotspots.js'
import './components/Industrial.js'
import './components/HowItWorks.js'
import './components/Partners.js'
import './components/Time.js'
import './components/LazyVideo.js'

const html = document.documentElement

/* ---------- Smooth scroll (Lenis driven by the GSAP ticker) ---------- */
const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
window.lenis = lenis
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
bus.on('scroll:stop', () => lenis.stop())
bus.on('scroll:start', () => lenis.start())
bus.on('scroll:to', (target) => lenis.scrollTo(target, { offset: 0, duration: 1.6 }))

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]')
  if (!a) return
  const url = new URL(a.href)
  if (url.pathname !== location.pathname || !url.hash) return
  const el = document.querySelector(url.hash)
  if (!el) return
  e.preventDefault()
  bus.emit('nav:close')
  lenis.scrollTo(el, { duration: 1.6 })
})

/* ---------- Loader ---------- */
function runLoader() {
  const loader = document.querySelector('.c-loader')
  if (!loader) return ready()
  const pctEl = loader.querySelector('[data-pct]')
  lenis.stop()

  const assets = [...document.querySelectorAll('img[src]:not([loading="lazy"])')].slice(0, 16)
  const heroVid = document.querySelector('.hero-video video')
  let done = 0
  const total = assets.length + (heroVid ? 1 : 0)
  const progress = { v: 0 }
  const tick = () => {
    done++
    gsap.to(progress, {
      v: done / total,
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => (pctEl.textContent = `(${Math.round(progress.v * 100)}%)`),
    })
  }
  const loads = assets.map(
    (img) =>
      new Promise((res) => {
        if (img.complete) return res()
        img.addEventListener('load', res, { once: true })
        img.addEventListener('error', res, { once: true })
      }).then(tick),
  )
  if (heroVid)
    loads.push(
      new Promise((res) => {
        if (heroVid.readyState >= 3) return res()
        heroVid.addEventListener('canplay', res, { once: true })
        setTimeout(res, 6000)
      }).then(tick),
    )

  Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 8000))])
    .then(() => gsap.to(progress, { v: 1, duration: 0.5, onUpdate: () => (pctEl.textContent = `(${Math.round(progress.v * 100)}%)`) }))
    .then(() => {
      const tl = gsap.timeline({ onComplete: () => loader.remove() })
      tl.to(loader.querySelectorAll('.loader-line > *'), { yPercent: -110, duration: 0.7, stagger: 0.05, ease: 'power3.in' })
      tl.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.15')
      tl.add(ready, '-=0.6')
    })
}

function ready() {
  html.classList.add('is-ready')
  lenis.start()
  bus.emit('app:ready')
  ScrollTrigger.refresh()
}

/* ---------- Page transitions (Swup) ---------- */
const swup = new Swup({
  containers: ['#swup'],
  animationSelector: '[class*="transition-"]',
})
swup.hooks.on('visit:start', () => bus.emit('nav:close'))
swup.hooks.on('content:replace', () => {
  lenis.scrollTo(0, { immediate: true })
})
swup.hooks.on('page:view', () => {
  bus.emit('page:view', location.pathname)
  requestAnimationFrame(() => ScrollTrigger.refresh())
})

window.addEventListener('load', () => ScrollTrigger.refresh())
runLoader()
