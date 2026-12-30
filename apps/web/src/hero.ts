import {
  Bodies,
  Body,
  Composite,
  Constraint,
  Engine,
  Vector,
  Sleeping,
} from 'matter-js'
import { drawClaw } from './claw'
const canvas = document.querySelector<HTMLCanvasElement>('.playfield')!
const ctx = canvas.getContext('2d')!
const lower = document.querySelector<HTMLButtonElement>('#lower')!
const coin = document.querySelector<HTMLButtonElement>('#coin')!
const arrows = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-move]'),
)
const output = document.querySelector('output')!
for (const button of [coin, lower, ...arrows]) button.disabled = true
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const engine = Engine.create({
  enableSleeping: true,
  positionIterations: 9,
  constraintIterations: 5,
})
const names = [
  '사자',
  '용',
  '고슴도치',
  '거위',
  '물방울',
  '늑대',
  '벚꽃나무',
  '이끼돌',
]
const sprites: HTMLCanvasElement[] = []
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b))
const rand = (a: number, b: number) => a + Math.random() * (b - a)
type Toy = { body: Body; id: number; size: number; mirror: number }
type Mode = 'ready' | 'opening' | 'descending' | 'closing' | 'lifting'
let mode: Mode = 'ready'
let toys: Toy[] = [],
  held: Toy | undefined,
  pin: Constraint | undefined
let w = 0,
  h = 0,
  floor = 0,
  home = 0,
  width = 0,
  head = 0,
  x = 0,
  y = 0,
  speed = 0,
  direction = 0,
  angle = 0,
  spin = 0,
  open = 0,
  time = 0,
  clock = 0
let intro = true,
  queued = false,
  remaining = 0,
  nextDrop = 0,
  pool: number[] = [],
  expires = 0
let candidate: Toy | undefined
function text(message: string) {
  output.textContent = message
  expires = clock + 1.65
}
function setMode(next: Mode) {
  mode = next
  canvas.dataset.state = mode
  time = 0
  for (const b of [...arrows, coin, lower]) b.disabled = next !== 'ready'
  if (mode !== 'ready') stop()
}
function make(
  id: number,
  cx: number,
  cy: number,
  size: number,
  rotation: number,
) {
  const options = {
    friction: 0.73,
    restitution: 0.21,
    frictionAir: 0.014,
    density: 0.001,
  }
  const body = Body.create({
    ...options,
    parts: [
      Bodies.circle(
        cx,
        cy - size * 0.145,
        size * (id === 4 ? 0.235 : 0.305),
        options,
      ),
      Bodies.circle(
        cx - size * 0.038,
        cy + size * 0.184,
        size * 0.258,
        options,
      ),
    ],
  })
  Body.setAngle(body, rotation)
  const toy = { body, id, size, mirror: Math.random() < 0.5 ? 1 : -1 }
  toys.push(toy)
  canvas.dataset.count = String(toys.length)
  Composite.add(engine.world, body)
  return toy
}
function gripPoint() {
  return {
    x: x - Math.sin(angle) * head * 0.43,
    y: y + Math.cos(angle) * head * 0.43,
  }
}
function hold(toy: Toy, offset: number) {
  held = toy
  const b = toy.body
  Sleeping.set(b, false)
  const contact = { x: offset, y: -toy.size * (intro ? 0.22 : 0.13) }
  pin = Constraint.create({
    pointA: gripPoint(),
    bodyB: b,
    pointB: contact,
    stiffness: 0.81,
    damping: 0.25,
    length: 0,
  })
  Composite.add(engine.world, pin)
  canvas.dataset.held = names[toy.id]
}
function release() {
  if (pin) Composite.remove(engine.world, pin)
  if (held) {
    Sleeping.set(held.body, false)
    Body.setVelocity(held.body, {
      x: clamp(speed / 60, -width * 0.022, width * 0.022),
      y: 0,
    })
    Body.setAngularVelocity(held.body, rand(-0.029, 0.029))
  }
  pin = undefined
  held = undefined
  canvas.dataset.held = ''
}
function resize() {
  const ww = canvas.clientWidth,
    hh = canvas.clientHeight
  if (w === ww && hh === h) return
  const ratio = ww / (w || ww),
    vertical = hh / (h || hh)
  w = ww
  h = hh
  const dpr = Math.min(devicePixelRatio, 2)
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  floor = h - Math.max(72, h * 0.1)
  home =
    document.querySelector('h1')!.offsetTop +
    document.querySelector('h1')!.offsetHeight +
    Math.max(34, h * 0.078)
  engine.gravity.scale = h * 0.0000021
  const old = width
  width = Math.min(h * 0.206, w * 0.255)
  head = intro ? Math.min(h * 0.339, w * 0.56) : width
  for (const wall of Composite.allBodies(engine.world).filter(
    (b) => b.isStatic,
  ))
    Composite.remove(engine.world, wall)
  Composite.add(engine.world, [
    Bodies.rectangle(w / 2, floor + 50, w + 200, 100, { isStatic: true }),
    ...[-50, w + 50].map((cx) =>
      Bodies.rectangle(cx, 0, 100, 4 * h, { isStatic: true }),
    ),
  ])
  if (!old) {
    x = w / 2
    y = home
    const lion = make(0, x - head * 0.035, y + head * 0.65, head, 0.11)
    lion.mirror = 1
    hold(lion, head * 0.035)
    setMode('ready')
  } else {
    x *= ratio
    y = mode === 'ready' ? home : Math.min(y * vertical, floor - head * 0.58)
    for (const toy of toys) {
      const scale = (intro ? head : width) / toy.size
      scaleToy(toy, scale)
      Body.setPosition(toy.body, {
        x: clamp(
          toy.body.position.x * ratio,
          toy.size * 0.4,
          w - toy.size * 0.4,
        ),
        y: Math.min(floor - toy.size * 0.43, toy.body.position.y * vertical),
      })
    }
  }
}
function scaleToy(toy: Toy, k: number) {
  Body.scale(toy.body, k, k)
  toy.size *= k
  if (pin && held === toy) pin.pointB = Vector.mult(pin.pointB, k)
  Sleeping.set(toy.body, false)
}
function start(drop: boolean) {
  if (mode !== 'ready') return
  queued = drop
  if (!drop) {
    remaining = w < h ? 4 : 6
    document.querySelector('.scene')?.classList.add('playing')
    nextDrop = clock + 0.28
    text('인형이 들어옵니다')
  }
  if (held || intro) setMode('opening')
  else if (drop) setMode('descending')
}
function spawn() {
  const limit = Math.max(7, Math.floor((w / width) * 2.05))
  if (toys.length >= limit) {
    const old = toys.find((t) => t !== held)!
    Composite.remove(engine.world, old.body)
    toys.splice(toys.indexOf(old), 1)
  }
  if (!pool.length) pool = names.map((_, i) => i)
  const id = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  const toy = make(
    id,
    rand(width * 0.5, w - width * 0.5),
    -width * 0.5,
    width,
    rand(-2.8, 2.8),
  )
  Body.setVelocity(toy.body, { x: (rand(-1, 1) * width) / 50, y: 1 })
  Body.setAngularVelocity(toy.body, rand(-0.09, 0.09))
}
function step(dt: number) {
  time += dt
  clock += dt
  if (clock > expires && output.textContent) output.textContent = ''
  if (remaining && clock > nextDrop) {
    spawn()
    remaining--
    nextDrop = clock + 0.18
  }
  const target = direction * Math.min(w * 0.63, h * 0.62)
  const old = speed
  speed += (target - speed) * (1 - Math.exp(-dt * (direction ? 6 : 9)))
  x += speed * dt
  const end = head * 0.47
  if (x < end || x > w - end) {
    x = clamp(x, end, w - end)
    speed *= -0.18
  }
  const length = Math.max(head * 0.5, y - home + head * 0.6)
  spin +=
    (speed - old) / length - ((angle * h * 2.8) / length) * dt - 3.1 * spin * dt
  angle = clamp(angle + spin * dt, -0.36, 0.36)
  if (mode === 'opening') {
    if (intro) {
      const k = Math.min(1, dt * 10)
      head += (width - head) * k
      if (held) scaleToy(held, head / held.size)
      if (time > 0.45) {
        intro = false
        head = width
        if (held) scaleToy(held, width / held.size)
      }
    }
    open = Math.min(1, time * 2.2)
    if (open > 0.72 && held) release()
    if (time > (queued ? 1.08 : 0.55)) setMode(queued ? 'descending' : 'ready')
  } else if (mode === 'descending') {
    y += dt * h * 0.51
    const pos = gripPoint()
    // The first reachable surface stops the carriage. Off-centre contacts are pushed sideways.
    candidate = toys
      .filter(
        (t) =>
          Math.abs(t.body.velocity.y) < width * 0.055 &&
          Math.abs(t.body.position.x - pos.x) < width * 0.68 &&
          Math.abs(t.body.position.y - pos.y) < width * 0.265,
      )
      .sort(
        (a, b) =>
          Math.abs(a.body.position.x - pos.x) -
          Math.abs(b.body.position.x - pos.x),
      )[0]
    if (candidate || y >= floor - head * 0.59) {
      y = Math.min(y, floor - head * 0.59)
      setMode('closing')
    }
  } else if (mode === 'closing') {
    open = 1 - clamp(time / 0.5, 0, 1)
    if (candidate && !held && time > 0.34) {
      const b = candidate.body,
        dx = gripPoint().x - b.position.x
      const moving = Math.abs(b.velocity.x) + Math.abs(b.velocity.y)
      if (
        Math.abs(dx) < width * 0.235 &&
        moving < width * 0.056 &&
        Math.abs(gripPoint().y - b.position.y) < width * 0.39
      ) {
        hold(candidate, dx * 0.76)
      } else {
        Sleeping.set(b, false)
        Body.setVelocity(b, {
          x: -Math.sign(dx) * width * 0.037,
          y: -width * 0.021,
        })
        Body.setAngularVelocity(b, -Math.sign(dx) * 0.11)
      }
      candidate = undefined
    }
    if (time > 0.64) setMode('lifting')
  } else if (mode === 'lifting') {
    y = Math.max(home, y - h * dt * 0.46)
    if (!held) open = Math.min(1, time * 2.3)
    if (y <= home) {
      text(
        held ? names[held.id] + ' 인형을 뽑았어요!' : '한 번 더 도전해 보세요',
      )
      setMode('ready')
    }
  }
  if (pin && held) {
    pin.pointA = gripPoint()
    if (Math.abs(speed) > 1 || mode !== 'ready') Sleeping.set(held.body, false)
  }
  Engine.update(engine, dt * 1000)
}
function paint() {
  ctx.clearRect(0, 0, w, h)
  const top = document.querySelector('h1')!
  const ceiling = top.offsetTop + top.offsetHeight
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, ceiling, w, h - ceiling)
  ctx.clip()
  drawClaw(ctx, x, y, head, angle, open, false, ceiling)
  ctx.restore()
  for (const { body, size } of toys) {
    const proximity = clamp(1 - (floor - body.position.y) / size, 0, 1)
    if (!proximity) continue
    ctx.save()
    ctx.translate(body.position.x, floor)
    ctx.scale(size * 0.59, size * 0.07)
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shadow.addColorStop(0, 'rgba(0,0,0,' + proximity + ')')
    shadow.addColorStop(1, 'transparent')
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  for (const toy of toys) {
    const { position, angle: rotation } = toy.body
    const size = toy.size
    ctx.save()
    ctx.translate(position.x, position.y)
    ctx.rotate(rotation)
    ctx.scale(toy.mirror, 1)
    ctx.drawImage(sprites[toy.id], -size * 0.5, -size * 0.5, size, size)
    ctx.restore()
  }
  drawClaw(ctx, x, y, head, angle, open, true, ceiling)
  const position = String(Math.round(x))
  if (canvas.dataset.x !== position) canvas.dataset.x = position
}
function stop() {
  direction = 0
  arrows.forEach((b) => b.classList.remove('held'))
}
function drive(b: HTMLButtonElement) {
  stop()
  if (mode === 'ready') {
    direction = Number(b.dataset.move)
    b.classList.add('held')
  }
}
for (const b of arrows) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    drive(b)
  }
  b.onlostpointercapture = b.onpointercancel = b.onpointerup = stop
  b.oncontextmenu = (e) => e.preventDefault()
  b.onclick = (e) => {
    if (!e.detail) {
      drive(b)
      setTimeout(stop, 175)
    }
  }
}
lower.onclick = () => start(true)
coin.onclick = () => start(false)
window.addEventListener('blur', stop)
let visible = true,
  frame = 0,
  last = 0,
  accumulator = 0
window.addEventListener('keydown', (e) => {
  if (
    !visible ||
    document.querySelector('dialog[open]') ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey
  )
    return
  if (!['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.key)) return
  if (e.key === 'ArrowDown' && !document.activeElement?.closest('.pad')) return
  e.preventDefault()
  if (!e.repeat) {
    if (e.key === 'ArrowDown') start(true)
    else drive(arrows[e.key === 'ArrowLeft' ? 0 : 1])
  }
})
window.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) stop()
})
function tick(now: number) {
  frame = 0
  if (!visible || document.hidden) return
  accumulator += Math.min(0.08, (now - last) / 1000)
  last = now
  while (accumulator >= 1 / 120) {
    step(1 / 120)
    accumulator -= 1 / 120
  }
  paint()
  frame = requestAnimationFrame(tick)
}
function wake() {
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
}
const atlas = new Image()
atlas.src = '/toys.webp'
atlas.decode().then(() => {
  for (let i = 0; i < 8; i++) {
    const sheet = document.createElement('canvas')
    sheet.width = sheet.height = 440
    const pen = sheet.getContext('2d')!
    pen.drawImage(
      atlas,
      ((i % 4) * atlas.width) / 4,
      (Math.floor(i / 4) * atlas.height) / 2,
      atlas.width / 4,
      atlas.height / 2,
      0,
      0,
      440,
      440,
    )
    // Discard translucent matte noise while retaining the fine fleece edges.
    const pixels = pen.getImageData(0, 0, 440, 440)
    for (let j = 3; j < pixels.data.length; j += 4)
      pixels.data[j] = (pixels.data[j] - 108) * 1.8
    pen.putImageData(pixels, 0, 0)
    sprites.push(sheet)
  }
  resize()
  if (!reduced.matches) spin = 0.57
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) stop()
    wake()
  }).observe(canvas)
  document.addEventListener('visibilitychange', wake)
  wake()
})
