import { Component, define } from '../core/Component.js'
import { gsap, SplitText } from '../core/gsap.js'

/** Hero: masked line reveal on the headline, video parallax and fade on scroll. */
class Hero extends Component {
  mount() {
    const title = this.$('.hero-title')
    const lines = this.$$('.hero-title .sl')
    const split = SplitText.create(lines, { type: 'words', mask: 'words', wordsClass: 'w' })
    gsap.set(split.words, { yPercent: 110 })
    gsap.set(this.$$('.hero-fade'), { autoAlpha: 0, y: 20 })
    gsap.set(this.$('.hero-bar'), { scaleY: 0 })

    this.whenReady(() => {
      const tl = gsap.timeline({ delay: 0.1 })
      tl.from(this.$('.hero-video'), { scale: 1.15, duration: 2.4, ease: 'expo.out' }, 0)
      tl.to(split.words, { yPercent: 0, duration: 1.2, stagger: 0.07, ease: 'expo.out' }, 0.2)
      tl.to(this.$('.hero-bar'), { scaleY: 1, duration: 1.2, ease: 'expo.inOut' }, 0.4)
      tl.to(this.$$('.hero-fade'), { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1 }, 0.8)
    })

    gsap.to(this.$('.hero-video'), {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: { trigger: this, start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to(title, {
      yPercent: -30,
      autoAlpha: 0.2,
      ease: 'none',
      scrollTrigger: { trigger: this, start: 'top top', end: 'bottom top', scrub: true },
    })
  }
}

define('c-hero', Hero)
