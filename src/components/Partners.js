import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger } from '../core/gsap.js'

/**
 * Sticky partner list. The tall list scrolls past a fixed reading line; the
 * name on the line lights up in the accent colour and the panel on the right
 * swaps to that partner's mark and blurb.
 */
class Partners extends Component {
  mount() {
    this.list = this.$('.partners-list')
    this.items = this.$$('.partners-item')
    this.panels = this.$$('.partners-panel')
    this.count = this.panels.length
    this.active = -1
    gsap.set(this.panels, { autoAlpha: 0 })

    this.st = ScrollTrigger.create({
      trigger: this,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (s) => this.update(s.progress),
    })
    this.update(0)
  }

  update(p) {
    // list contains the partners twice; scroll through the first copy
    const itemH = this.items[0].offsetHeight
    const y = -p * itemH * (this.count - 1)
    gsap.set(this.list, { y })
    const idx = Math.round(p * (this.count - 1))
    if (idx === this.active) return
    this.active = idx
    this.items.forEach((el, i) => el.classList.toggle('is-active', i % this.count === idx && i < this.count * 2))
    this.panels.forEach((el, i) => {
      gsap.to(el, { autoAlpha: i === idx ? 1 : 0, y: i === idx ? 0 : 10, duration: 0.4, overwrite: true })
    })
  }

  unmount() {
    this.st?.kill()
  }
}

define('c-partners', Partners)
