import { define } from '../core/Component.js'
import { gsap } from '../core/gsap.js'
import { Steps } from './Steps.js'

/**
 * "Our solution" walkthrough: four sticky steps. Each step's illustration is
 * inline SVG; `.ill-pop` elements pop in, `.ill-draw` strokes draw on,
 * `.ill-pulse` loop gently while the step is active.
 */
class HowItWorks extends Steps {
  get stepSelector() {
    return '.hiwstep'
  }

  mount() {
    super.mount()
    this.tabs = this.$$('.hiw-tab')
    this.tabs.forEach((t, i) =>
      t.addEventListener('click', () => {
        const b = this.bounds[i]
        const top = this.getBoundingClientRect().top + scrollY
        const range = this.offsetHeight - innerHeight
        this.emit('scroll:to', top + range * (b.start + 0.02))
      }),
    )
  }

  onStepChange(i, prev) {
    this.tabs?.forEach((t, k) => t.classList.toggle('is-active', k === i))
    const ill = this.$$('.hiwillus')
    if (prev > -1 && ill[prev]) gsap.to(ill[prev], { autoAlpha: 0, duration: 0.5 })
    if (ill[i]) gsap.to(ill[i], { autoAlpha: 1, duration: 0.5 })
  }

  buildAnim(type, step) {
    if (type !== 'hiw') return super.buildAnim(type, step)
    const tl = gsap.timeline()
    tl.add(super.buildAnim('words', step), 0)
    const p = step.querySelector('.hiw-text')
    if (p) tl.fromTo(p, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.3)
    const ill = this.$$('.hiwillus')
    gsap.set(ill, { autoAlpha: 0 })
    step = ill[this.$steps.indexOf(step)] || step
    const pops = step.querySelectorAll('.ill-pop')
    tl.fromTo(pops, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.05, ease: 'back.out(2)' }, 0.1)
    const draws = step.querySelectorAll('.ill-draw')
    draws.forEach((d) => d.setAttribute('pathLength', '1'))
    tl.fromTo(draws, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: 0.04, ease: 'power2.inOut' }, 0.2)
    const bars = step.querySelectorAll('.ill-bar')
    tl.fromTo(bars, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out' }, 0.3)
    const pulses = step.querySelectorAll('.ill-pulse')
    pulses.forEach((el, i) =>
      gsap.to(el, { opacity: 0.25, duration: 0.8, repeat: -1, yoyo: true, delay: i * 0.15, ease: 'sine.inOut' }),
    )
    const spin = step.querySelector('.ill-spin')
    if (spin) gsap.to(spin, { rotation: 360, svgOrigin: '200 200', duration: 40, repeat: -1, ease: 'none' })
    return tl
  }
}

define('c-hiw', HowItWorks)
