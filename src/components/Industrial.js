import { define } from '../core/Component.js'
import { gsap } from '../core/gsap.js'
import { Steps } from './Steps.js'

/**
 * "Spacecraft engineering doesn't scale" sequence:
 *   1. slide  – headline sweeps across (scrubbed)
 *   2. graph  – a web of constraints draws itself around the headline
 *   3. reveal – columns rise and wipe to light, then the answer appears
 */
class Industrial extends Steps {
  get stepSelector() {
    return '.industrialstep'
  }

  buildAnim(type, step) {
    if (type === 'graph') return this.buildGraph(step)
    if (type === 'reveal') return this.buildReveal(step)
    return super.buildAnim(type, step)
  }

  buildGraph(step) {
    const nodes = [...step.querySelectorAll('.node')]
    const svg = step.querySelector('.graph-lines')
    const pts = nodes.map((n) => [parseFloat(n.style.left), parseFloat(n.style.top)])
    const links = (step.dataset.links || '').split(',').map((p) => p.split('-').map(Number))
    svg.innerHTML = links
      .map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" pathLength="1" />`)
      .join('')
    const lines = [...svg.querySelectorAll('line')]
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 })

    const tl = gsap.timeline()
    tl.add(super.buildAnim('chars', step), 0)
    tl.fromTo(nodes, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, stagger: 0.07, ease: 'back.out(1.8)' }, 0.2)
    tl.to(lines, { strokeDashoffset: 0, duration: 0.9, stagger: 0.05, ease: 'power2.inOut' }, 0.45)
    nodes.forEach((n, i) => {
      gsap.to(n, { y: (i % 2 ? 1 : -1) * 6, duration: 2 + (i % 3) * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    })
    return tl
  }

  buildReveal(step) {
    const cols = step.querySelectorAll('.industrialtransition')
    const tl = gsap.timeline()
    tl.fromTo(cols, { yPercent: 100, scaleY: 1 }, { yPercent: 0, scaleY: 1, ease: 'none', stagger: 0.075 })
    tl.to(cols, { backgroundColor: '#efefef', ease: 'none', duration: 0.5, stagger: 0.075 }, '<+=0.5')
    const title = step.querySelector('.title')
    tl.fromTo(title, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: 'power2.out' }, 1.1)
    tl.fromTo(step.querySelector('.industrialstep-sub'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.4)
    tl.to({}, { duration: 0.6 }) // hold the finished state before the section scrolls away
    this.revealStep = step
    this.subText = step.querySelector('.industrialstep-sub .font-lcd')
    this.subOriginal = this.subText?.textContent
    return tl
  }

  onStepProgress(i, p) {
    const onReveal = this.$steps[i] === this.revealStep
    const dark = onReveal && p > 0.35
    if (dark !== this.dark) {
      this.dark = dark
      this.emit('header:dark', { key: 'industrial', active: dark })
    }
    const sub = onReveal && p > 0.75
    if (sub !== this.subPlayed && this.subText) {
      this.subPlayed = sub
      if (sub)
        gsap.to(this.subText, {
          duration: 1.4,
          ease: 'expo.out',
          scrambleText: { text: this.subOriginal, chars: '%*£/V+*{}-)(', speed: 0.5 },
        })
    }
  }

  onExit() {
    this.dark = false
    this.emit('header:dark', { key: 'industrial', active: false })
  }

  unmount() {
    this.emit('header:dark', { key: 'industrial', active: false })
    super.unmount()
  }
}

define('c-industrial', Industrial)
