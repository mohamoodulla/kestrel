import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger, SplitText } from '../core/gsap.js'

const DIM = '#5a5a5a'

/**
 * Sticky step scroller. The element becomes N × data-length vh tall, its
 * content sticks to the viewport and steps cross-fade as you scroll.
 * Progress lines + "01/03" counter track the active step. Each step plays
 * an entrance timeline (data-anim) or scrubs it (data-scrub).
 */
export class Steps extends Component {
  get stepSelector() {
    return '.step'
  }

  mount() {
    this.$steps = this.$$(this.stepSelector)
    if (!this.$steps.length) return
    this.$lines = this.$$('.progress-step-line')
    this.$current = this.$('[data-progress-current]')
    this.current = -1

    const lengths = this.$steps.map((s) => parseFloat(s.dataset.length) || 100)
    const total = lengths.reduce((a, b) => a + b, 0)
    let acc = 0
    this.bounds = lengths.map((l) => {
      const b = { start: acc / total, span: l / total }
      acc += l
      return b
    })

    this.classList.add('c-steps')
    this.style.height = total + 'vh'
    const inner = document.createElement('div')
    inner.className = 'c-steps-inner'
    while (this.firstChild) inner.appendChild(this.firstChild)
    this.appendChild(inner)
    this.$steps.forEach((s) => s.classList.add('c-steps-item'))

    this.anims = this.$steps.map((s) => {
      const tl = this.buildAnim(s.dataset.anim || 'chars', s)
      tl.pause(0)
      return { tl, scrub: s.hasAttribute('data-scrub') }
    })
    gsap.set(this.$steps, { autoAlpha: 0 })
    gsap.set(this.$lines, { scaleX: 0, transformOrigin: 'left center' })

    this.st = ScrollTrigger.create({
      trigger: this,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => this.onScroll(s.progress),
      onToggle: (s) => {
        this.entered = s.isActive
        if (s.isActive) this.playCurrent()
        else this.onExit?.()
      },
    })
    this.onScroll(0)
  }

  onScroll(p) {
    let idx = this.bounds.findIndex((b) => p < b.start + b.span)
    if (idx === -1) idx = this.$steps.length - 1
    const b = this.bounds[idx]
    const local = gsap.utils.clamp(0, 1, (p - b.start) / b.span)
    this.$lines.forEach((l, i) => gsap.set(l, { scaleX: i < idx ? 1 : i === idx ? local : 0 }))
    if (idx !== this.current) this.goTo(idx)
    const a = this.anims[idx]
    if (a.scrub) a.tl.progress(local)
    this.onStepProgress?.(idx, local)
  }

  goTo(i) {
    const prev = this.current
    this.current = i
    if (prev > -1) {
      gsap.to(this.$steps[prev], { autoAlpha: 0, duration: 0.6, ease: 'power2.out' })
      if (!this.anims[prev].scrub) this.anims[prev].tl.pause(0)
      this.$steps[prev].classList.remove('is-active')
      this.$steps[prev].dispatchEvent(new CustomEvent('step:leave', { detail: { index: prev } }))
    }
    gsap.to(this.$steps[i], { autoAlpha: 1, duration: 0.6, ease: 'power2.out' })
    this.$steps[i].classList.add('is-active')
    this.$steps[i].dispatchEvent(new CustomEvent('step:enter', { detail: { index: i } }))
    if (this.$current) this.$current.textContent = String(i + 1).padStart(2, '0')
    this.onStepChange?.(i, prev)
    if (this.entered) this.playCurrent()
  }

  playCurrent() {
    const a = this.anims[this.current]
    if (a && !a.scrub) a.tl.restart()
  }

  buildAnim(type, step) {
    const tl = gsap.timeline()
    const title = step.querySelector('.title') || step
    switch (type) {
      case 'slide': {
        const split = SplitText.create(title, { type: 'words' })
        const vw = window.innerWidth
        tl.fromTo(title, { x: vw }, { x: () => -title.scrollWidth, ease: 'none' })
        tl.eventCallback('onUpdate', () => {
          const x = gsap.getProperty(title, 'x')
          split.words.forEach((w) => {
            const c = w.offsetLeft + w.offsetWidth / 2 + x
            const t = gsap.utils.clamp(0, 1, gsap.utils.mapRange(vw, vw * 0.55, 0, 1, c))
            const out = gsap.utils.clamp(0.15, 1, gsap.utils.mapRange(0, vw * 0.25, 0.15, 1, c))
            gsap.set(w, { yPercent: (1 - t) * 60, opacity: Math.min(t, out) })
          })
        })
        break
      }
      case 'words': {
        const split = SplitText.create(title, { type: 'words', mask: 'words', wordsClass: 'w' })
        tl.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'power4.out' })
        break
      }
      case 'fade':
        tl.fromTo(title, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8 })
        break
      case 'chars':
      default: {
        const split = SplitText.create(title, { type: 'words, chars' })
        const color = getComputedStyle(title).color
        tl.fromTo(split.chars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.018, ease: 'power1.out' })
        tl.fromTo(split.chars, { color: DIM }, { color, duration: 0.3, stagger: 0.018 }, 0.25)
      }
    }
    return tl
  }

  unmount() {
    this.st?.kill()
  }
}

class About extends Steps {
  get stepSelector() {
    return '.aboutstep'
  }
}

define('c-about', About)
