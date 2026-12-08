import { Component, define } from '../core/Component.js'

/** Live clock in mission-control style (UTC). */
class Time extends Component {
  mount() {
    const fmt = () => {
      const d = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      this.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`
    }
    fmt()
    this.timer = setInterval(fmt, 1000)
  }

  unmount() {
    clearInterval(this.timer)
  }
}

define('c-time', Time)
