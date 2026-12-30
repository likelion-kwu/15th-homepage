const stage = document.querySelector<HTMLElement>('.stage')!
const art = stage.querySelector('img')!
const canvas = stage.querySelector('canvas')!
const ctx = canvas.getContext('2d')
const motion = document.querySelector<HTMLButtonElement>('#motion')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let playing = !reduced.matches,
  visible = false,
  frame = 0,
  time = 0,
  last = 0
let x = 0,
  y = 0,
  tx = 0,
  ty = 0
const embers = Array.from({ length: 65 }, () => ({
  x: Math.random(),
  y: Math.random(),
  speed: 0.015 + Math.random() * 0.04,
  size: 0.5 + Math.random() * 1.6,
}))

function paint(t: number) {
  frame = requestAnimationFrame(paint)
  if (t - last < 30 || !ctx || !art.naturalWidth) return
  time += Math.min(50, t - last) / 1000
  last = t
  x += (tx - x) * 0.08
  y += (ty - y) * 0.08
  stage.style.transform =
    'translate3d(' +
    x * 16 +
    'px,' +
    (y * 14 + Math.sin(time * 1.35) * 7) +
    'px,0)'
  // Isolate highlights from the glass so the light never brightens the black background.
  const n = canvas.width
  ctx.clearRect(0, 0, n, n)
  ctx.drawImage(art, 0, 0, n, n)
  const center = n * (((time * 0.24) % 2) - 0.45 + x * 0.3)
  const beam = ctx.createLinearGradient(
    center - 0.25 * n,
    0,
    center + 0.25 * n,
    0.15 * n,
  )
  beam.addColorStop(0, 'black')
  beam.addColorStop(0.5, '#b58246')
  beam.addColorStop(1, 'black')
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = beam
  ctx.fillRect(0, 0, n, n)
  ctx.globalCompositeOperation = 'source-over'
  for (const p of embers) {
    const u = (p.x + time * p.speed) % 1
    const v = (p.y + 1 - ((time * p.speed * 0.52) % 1)) % 1
    ctx.globalAlpha = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.82
    ctx.fillStyle = '#ff792d'
    ctx.beginPath()
    ctx.ellipse(
      u * n,
      v * n,
      p.size * 1.9,
      p.size * 0.65,
      -0.55,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
function sync() {
  cancelAnimationFrame(frame)
  motion.setAttribute('aria-pressed', String(playing))
  canvas.hidden = !playing
  if (!playing) stage.style.transform = ''
  if (playing && visible && ctx) frame = requestAnimationFrame(paint)
}
canvas.width = canvas.height = innerWidth < 700 ? 480 : 880
motion.onclick = () => {
  playing = !playing
  sync()
}
reduced.onchange = () => {
  playing = !reduced.matches
  sync()
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  sync()
}).observe(stage)
document.addEventListener('pointermove', (event) => {
  tx = (event.clientX / innerWidth) * 2 - 1
  ty = (event.clientY / innerHeight) * 2 - 1
})
sync()
export {}
