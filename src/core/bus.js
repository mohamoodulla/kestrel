const listeners = new Map()

export const bus = {
  on(evt, fn) {
    if (!listeners.has(evt)) listeners.set(evt, new Set())
    listeners.get(evt).add(fn)
  },
  off(evt, fn) {
    listeners.get(evt)?.delete(fn)
  },
  emit(evt, detail) {
    listeners.get(evt)?.forEach((fn) => fn(detail))
  },
}
