import { Component, define } from '../core/Component.js'
import { gsap } from '../core/gsap.js'

/** Labelled hotspots over the propulsion module: dot pulses, leader line draws, tag scrambles in. */
class Hotspots extends Component {
  mount() {
    const spots = this.$$('.hotspot')
    const tl = gsap.timeline({
      scrollTrigger: { trigger: this, start: 'top 55%', once: true },
    })
    spots.forEach((s, i) => {
      const tag = s.querySelector('.hotspot-tag span')
      const text = tag.textContent
      tag.textContent = ''
      tl.from(s.querySelector('.hotspot-dot'), { scale: 0, duration: 0.5, ease: 'back.out(2)' }, i * 0.18)
      tl.from(s.querySelector('.hotspot-line'), { scaleX: 0, duration: 0.6, ease: 'expo.out' }, i * 0.18 + 0.15)
      tl.from(s.querySelector('.hotspot-tag'), { autoAlpha: 0, duration: 0.2 }, i * 0.18 + 0.4)
      tl.to(tag, { duration: 0.9, ease: 'none', scrambleText: { text, chars: '░▒/+*', speed: 0.6 } }, i * 0.18 + 0.4)
    })
  }
}

define('c-hotspots', Hotspots)
