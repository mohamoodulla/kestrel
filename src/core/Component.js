import { gsap } from './gsap.js'
import { bus } from './bus.js'

/**
 * Base custom element. Mirrors the reference architecture: every interactive
 * block is a `c-*` element that mounts inside a GSAP context and reverts
 * cleanly when Swup swaps the page out.
 */
export class Component extends HTMLElement {
  connectedCallback() {
    if (this._token) return
    const token = (this._token = {})
    // Wait one frame so children are upgraded / laid out. A parent may move
    // this node during that frame (disconnect + reconnect); the token makes
    // sure only the latest connection mounts.
    requestAnimationFrame(() => {
      if (this._token !== token || !this.isConnected || this._live) return
      this._live = true
      this.ctx = gsap.context(() => this.mount?.(), this)
    })
  }

  disconnectedCallback() {
    // Moved within the document (e.g. re-parented by Steps): keep running.
    queueMicrotask(() => {
      if (this.isConnected) return
      this._token = null
      if (!this._live) return
      this._live = false
      this._off?.forEach((f) => f())
      this._off = []
      this.unmount?.()
      this.ctx?.revert()
    })
  }

  $(s) {
    return this.querySelector(s)
  }

  $$(s) {
    return [...this.querySelectorAll(s)]
  }

  on(evt, fn) {
    bus.on(evt, fn)
    ;(this._off ||= []).push(() => bus.off(evt, fn))
  }

  emit(evt, detail) {
    bus.emit(evt, detail)
  }

  /** Runs `fn` now if the loader has finished, otherwise once it does. */
  whenReady(fn) {
    if (document.documentElement.classList.contains('is-ready')) fn()
    else this.on('app:ready', fn)
  }
}

export function define(name, cls) {
  if (!customElements.get(name)) customElements.define(name, cls)
}
