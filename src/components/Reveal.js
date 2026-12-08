import { Component, define } from '../core/Component.js'
import { gsap, SplitText } from '../core/gsap.js'

/**
 * Generic scroll reveal. data-type: "lines" (default) | "words" | "chars" | "fade" | "scramble"
 */
class Reveal extends Component {
  mount() {
    const type = this.dataset.type || 'lines'
    const delay = parseFloat(this.dataset.delay) || 0
    const st = { trigger: this, start: this.dataset.start || 'top 85%', once: true }

    if (type === 'fade') {
      gsap.from(this, { autoAlpha: 0, y: 40, duration: 1.1, delay, scrollTrigger: st })
      return
    }
    if (type === 'scramble') {
      const text = this.textContent
      this.textContent = ''
      gsap.to(this, {
        duration: 1.2,
        delay,
        ease: 'expo.out',
        scrambleText: { text, chars: '%*/+{}-()', speed: 0.5 },
        scrollTrigger: st,
      })
      return
    }
    const split = SplitText.create(this, {
      type: type === 'chars' ? 'words, chars' : type,
      mask: type === 'chars' ? undefined : type,
      linesClass: 'l', wordsClass: 'w',
    })
    const targets = split[type] || split.lines
    gsap.from(targets, {
      yPercent: type === 'chars' ? 0 : 110,
      autoAlpha: type === 'chars' ? 0 : 1,
      duration: type === 'chars' ? 0.5 : 1.1,
      stagger: type === 'chars' ? 0.015 : 0.08,
      ease: 'expo.out',
      delay,
      scrollTrigger: st,
    })
  }
}

define('c-reveal', Reveal)
