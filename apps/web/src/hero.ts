import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
const motion = document.querySelector<HTMLButtonElement>('#motion')!
const rig = document.querySelector<HTMLElement>('.rig')!
const scene = document.querySelector<HTMLElement>('.scene')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let smooth: Lenis | undefined,
  play = false,
  visible = true,
  frame = 0,
  last = 0,
  elapsed = 0
let target = 0,
  x = 0,
  velocity = 0,
  angle = 0,
  spin = 0
const ease = (v: number) =>
  0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, v)))
const joints = [38, 54, 48, 70, 62].map((k) => ({ k, pos: 0, speed: 0 }))
function draw(dt: number) {
  const t = elapsed
  // The carriage lowers, grips, then hoists the prize. The load swings under acceleration.
  const drop = ease(t / 0.82) - ease((t - 1.12) / 1.15)
  const grip = ease((t - 0.76) / 0.4)
  const acceleration = 32 * (target - x) - 9 * velocity
  velocity += acceleration * dt
  x += velocity * dt
  spin +=
    (-17 * angle - 2.45 * spin + acceleration * 0.22 + Math.sin(t * 2) * 0.45) *
    dt
  angle += spin * dt
  const sway =
    angle +
    0.17 * Math.sin((t - 1.12) * 4.3) * Math.exp(-Math.max(0, t - 1.12) * 1.35)
  const body = joints[0]
  joints.forEach((joint, i) => {
    const force =
      (i ? 2.8 : 1.75) * acceleration -
      (i ? body.speed * 2 : spin * 1.3) +
      Math.sin(t * 3 + i) * 0.24
    joint.speed += (force - joint.k * joint.pos - 4.1 * joint.speed) * dt
    joint.pos += joint.speed * dt
    rig.style.setProperty(
      '--joint' + i,
      Math.tanh(joint.pos) * (i ? 0.64 : 0.38) * grip + 'rad',
    )
  })
  rig.style.transform =
    'translate(' +
    x * 100 +
    '%,' +
    (drop * 66 + Math.sin(t * 1.6) * 1.3) +
    '%) rotate(' +
    sway * grip +
    'rad)'
  rig.style.setProperty('--open', -28 * (1 - grip) + 'deg')
  rig.style.setProperty('--rest', 66 * (1 - grip) * (1 - drop) + '%')
}
function tick(now: number) {
  frame = 0
  if (!play || !visible || document.hidden) return
  const dt = last ? (now - last) / 1000 : 0
  last = now
  elapsed += dt
  draw(Math.min(dt, 0.045))
  frame = requestAnimationFrame(tick)
}
function wake() {
  if (!frame) {
    last = 0
    frame = requestAnimationFrame(tick)
  }
}
function toggle(value: boolean) {
  play = value
  smooth?.destroy()
  smooth =
    play && !reduced.matches
      ? new Lenis({
          autoRaf: true,
          lerp: 0.105,
          prevent: (node) => node.tagName === 'DIALOG',
          anchors: true,
        })
      : undefined
  document.documentElement.classList.toggle('motion-off', !play)
  motion.setAttribute('aria-pressed', String(play))
  if (!play) {
    elapsed = 3
    rig.removeAttribute('style')
  }
  wake()
}
scene.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && elapsed > 2.2)
    target =
      (e.clientX / innerWidth - 0.5) *
      Math.min(1.12, (innerWidth / innerHeight) * 0.95)
})
scene.addEventListener('pointerleave', () => (target = 0))
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting
  wake()
}).observe(scene)
document.addEventListener('visibilitychange', wake)
motion.onclick = () => toggle(!play)
reduced.onchange = () => toggle(!reduced.matches)
toggle(!reduced.matches)
