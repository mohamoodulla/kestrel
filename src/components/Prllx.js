import { Component, define } from '../core/Component.js'
import { gsap } from '../core/gsap.js'

/** Scroll parallax: data-speed (yPercent travel), data-scale (end scale). */
class Prllx extends Component {
  mount() {
    const speed = parseFloat(this.dataset.speed ?? 15)
    const scale = parseFloat(this.dataset.scale ?? 1)
    gsap.fromTo(
      this.firstElementChild || this,
      { yPercent: -speed, scale: scale > 1 ? 1 : scale },
      {
        yPercent: speed,
        scale: scale > 1 ? scale : 1,
        ease: 'none',
        scrollTrigger: { trigger: this, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  }
}

define('c-prllx', Prllx)
