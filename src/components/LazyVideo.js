import { Component, define } from '../core/Component.js'
import { ScrollTrigger } from '../core/gsap.js'

/** Plays its <video> only while on screen. */
class LazyVideo extends Component {
  mount() {
    const v = this.querySelector('video')
    if (!v) return
    this.st = ScrollTrigger.create({
      trigger: this,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => (s.isActive ? v.play().catch(() => {}) : v.pause()),
    })
  }

  unmount() {
    this.st?.kill()
  }
}

define('c-video', LazyVideo)
