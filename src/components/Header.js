import { Component, define } from '../core/Component.js'
import { gsap, ScrollTrigger } from '../core/gsap.js'

/**
 * Fixed header: logo mark, a pill showing the current section and a contact
 * button. The pill opens the nav list. Hides on scroll down, returns on scroll up,
 * and flips to a dark variant over light sections.
 */
class Header extends Component {
  mount() {
    this.$label = this.$('[data-current]')
    this.$nav = this.$('.nav')
    this.$toggle = this.$('.navtoggle')
    this.$list = this.$('.navlist')
    this.darkKeys = new Set()
    this.lastY = 0

    this.$toggle.addEventListener('click', () => this.toggle())
    this.on('nav:close', () => this.toggle(false))
    this.on('header:dark', ({ key, active }) => {
      active ? this.darkKeys.add(key) : this.darkKeys.delete(key)
      this.classList.toggle('--dark', this.darkKeys.size > 0)
    })
    this.on('page:view', () => this.bindSections())

    this.onScroll = this.onScroll.bind(this)
    window.addEventListener('scroll', this.onScroll, { passive: true })

    gsap.set(this.$list, { height: 0 })
    this.whenReady(() => {
      gsap.from(this.$$('.header-anim'), { yPercent: -120, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'expo.out' })
    })
    this.bindSections()
  }

  bindSections() {
    this.sectionTriggers?.forEach((t) => t.kill())
    this.darkKeys.clear()
    this.classList.remove('--dark')
    this.sectionTriggers = [...document.querySelectorAll('[data-label]')].map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) this.setLabel(el.dataset.label)
          if (el.hasAttribute('data-header-dark')) {
            self.isActive ? this.darkKeys.add(el) : this.darkKeys.delete(el)
            this.classList.toggle('--dark', this.darkKeys.size > 0)
          }
        },
      }),
    )
  }

  setLabel(text) {
    if (!this.$label || this.$label.dataset.text === text) return
    this.$label.dataset.text = text
    gsap.to(this.$label, {
      duration: 0.8,
      ease: 'none',
      scrambleText: { text, chars: '░▒▓/\\|*+-', speed: 0.6 },
    })
    this.$$('.navlist-item').forEach((a) => a.classList.toggle('w--current', a.dataset.name === text))
  }

  toggle(force) {
    const open = force ?? !this.$nav.classList.contains('--open')
    if (open === this.$nav.classList.contains('--open')) return
    this.$nav.classList.toggle('--open', open)
    gsap.to(this.$list, { height: open ? 'auto' : 0, duration: 0.6, ease: 'expo.out' })
    gsap.fromTo(
      this.$$('.navlist-item, .navsocials'),
      { autoAlpha: open ? 0 : 1, y: open ? 12 : 0 },
      { autoAlpha: open ? 1 : 0, y: 0, stagger: open ? 0.04 : 0, duration: open ? 0.5 : 0.2 },
    )
  }

  onScroll() {
    const y = window.scrollY
    const down = y > this.lastY && y > 200
    // Reference keeps the header pinned; only collapse the open menu on fast scroll.
    if (down && Math.abs(y - this.lastY) > 240) this.toggle(false)
    if (Math.abs(y - this.lastY) > 6) this.lastY = y
  }

  unmount() {
    window.removeEventListener('scroll', this.onScroll)
    this.sectionTriggers?.forEach((t) => t.kill())
  }
}

define('c-header', Header)
