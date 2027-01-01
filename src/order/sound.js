// The new-order chime. Phones only allow sound after a tap, so the first tap unlocks it.
let ctx = null

function wake() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
  } catch {
    ctx = null
  }
}

export function unlockSound() {
  document.addEventListener('pointerup', wake)
  return () => document.removeEventListener('pointerup', wake)
}

export function chime(loud) {
  if (!ctx || ctx.state !== 'running') return
  ;[784, 1047].forEach((pitch, k) => {
    const note = ctx.createOscillator()
    const level = ctx.createGain()
    const at = ctx.currentTime + k * 0.22
    note.frequency.value = pitch
    level.gain.setValueAtTime(0.0001, at)
    level.gain.exponentialRampToValueAtTime(loud ? 0.6 : 0.3, at + 0.02)
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.5)
    note.connect(level)
    level.connect(ctx.destination)
    note.start(at)
    note.stop(at + 0.55)
  })
}
