import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger } from '../core/gsap.js'

/**
 * Propellant selector. Xenon loops; picking another propellant plays its
 * Flow-generated morph clip (xenon → hydrazine / green / cold gas) and holds
 * the final frame. Cycles automatically until the visitor picks one.
 */
class Fluids extends Component {
  mount() {
    this.tabs = this.$$('[data-fluid-tab]')
    this.videos = Object.fromEntries(this.$$('video[data-fluid]').map((v) => [v.dataset.fluid, v]))
    this.order = this.tabs.map((t) => t.dataset.fluidTab)
    this.active = null
    this.auto = true

    this.tabs.forEach((t) =>
      t.addEventListener('click', () => {
        this.auto = false
        this.select(t.dataset.fluidTab)
      }),
    )
    gsap.set(Object.values(this.videos), { autoAlpha: 0 })
    this.select(this.order[0], true)

    this.st = ScrollTrigger.create({
      trigger: this,
      start: 'top 70%',
      end: 'bottom top',
      onToggle: (s) => {
        this.visible = s.isActive
        const v = this.videos[this.active]
        if (s.isActive) {
          v?.play().catch(() => {})
          this.schedule()
        } else {
          v?.pause()
          clearTimeout(this.timer)
        }
      },
    })

    gsap.from(this.$$('.fluids-tab'), {
      autoAlpha: 0,
      y: 20,
      stagger: 0.08,
      scrollTrigger: { trigger: this.$('.fluids-tabs'), start: 'top 90%', once: true },
    })
  }

  schedule() {
    clearTimeout(this.timer)
    if (!this.auto || !this.visible) return
    this.timer = setTimeout(() => {
      const next = this.order[(this.order.indexOf(this.active) + 1) % this.order.length]
      this.select(next)
    }, this.active === this.order[0] ? 4000 : 7500)
  }

  select(name, instant = false) {
    if (name === this.active) return
    const prev = this.videos[this.active]
    const next = this.videos[name]
    this.active = name
    this.tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.fluidTab === name))
    this.$('[data-fluid-name]').textContent = this.$(`[data-fluid-tab="${name}"]`).dataset.desc || ''

    next.currentTime = 0
    next.play().catch(() => {})
    gsap.to(next, { autoAlpha: 1, duration: instant ? 0 : 0.5, overwrite: true })
    if (prev) gsap.to(prev, { autoAlpha: 0, duration: 0.5, delay: 0.15, overwrite: true, onComplete: () => prev.pause() })
    this.schedule()
  }

  unmount() {
    clearTimeout(this.timer)
    this.st?.kill()
  }
}

define('c-fluids', Fluids)
