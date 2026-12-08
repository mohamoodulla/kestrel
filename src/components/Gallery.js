import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger } from '../core/gsap.js'

/**
 * Scatter gallery: images pop in at fixed positions around the viewport as
 * the section progresses, drifting slightly with the pointer.
 */
const SPOTS = [
  [16, 24], [82, 20], [12, 74], [88, 76], [42, 16], [60, 86], [9, 48], [91, 48],
  [36, 86], [64, 14], [26, 60], [74, 64], [22, 90], [78, 92], [50, 8], [50, 92],
]

class Gallery extends Component {
  mount() {
    this.items = this.$$('.c-gallery-item')
    this.items.forEach((el, i) => {
      const [x, y] = SPOTS[i % SPOTS.length]
      el.style.left = x + '%'
      el.style.top = y + '%'
      el.dataset.depth = (0.4 + (i % 4) * 0.25).toFixed(2)
    })
    gsap.set(this.items, { xPercent: -50, yPercent: -50, scale: 0 })
    gsap.set(this.$$('.c-gallery-item img'), { opacity: 0 })

    const host = this.closest('.c-steps-item') || this
    this.tl = gsap.timeline({ paused: true })
    this.items.forEach((el, i) => {
      this.tl.to(el, { scale: 1, duration: 0.5, ease: 'back.out(1.4)' }, i * 0.12)
      this.tl.to(el.querySelector('img'), { opacity: 1, duration: 0.3 }, i * 0.12 + 0.1)
    })
    host.addEventListener('step:enter', () => this.tl.timeScale(1).play())
    host.addEventListener('step:leave', () => this.tl.timeScale(2.5).reverse())

    this.onMove = (e) => {
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      this.items.forEach((el) => {
        const d = parseFloat(el.dataset.depth)
        gsap.to(el, { x: -nx * 60 * d, y: -ny * 60 * d, duration: 1.2, ease: 'power3.out', overwrite: 'auto' })
      })
    }
    window.addEventListener('pointermove', this.onMove)
  }

  unmount() {
    window.removeEventListener('pointermove', this.onMove)
  }
}

define('c-gallery', Gallery)
