import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
export function init(
  canvas: HTMLCanvasElement,
  motion: HTMLButtonElement,
  isPlaying: () => boolean,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.1, 60)
  const env = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment()
  scene.environment = env.fromScene(room, 0.03).texture
  room.dispose()
  env.dispose()
  scene.environmentIntensity = 1.45
  function light(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
  ) {
    const l = new T.DirectionalLight(color, power)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(-3, 5, 4, 0xfff4ff, 2)
  light(3, -4, 1, 0x956aff, 4)
  light(-4, -1, -2, 0xff4511, 5)
  const body = new T.Group()
  scene.add(body)
  function paint(color: number, metalness = 0.58, roughness = 0.22) {
    return new T.MeshStandardMaterial({ color, metalness, roughness })
  }
  const pearl = paint(0xc5bfff, 0.78),
    chrome = paint(0xe6e4ff, 1, 0.105),
    dark = paint(0x18152b, 0.42),
    orange = paint(0xff4204, 0.29, 0.16),
    purple = paint(0x7542ff, 0.36)
  const pieces: { mesh: T.Mesh; home: T.Vector3; dir: T.Vector3 }[] = []
  function add(
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    depth = 0,
    parent: T.Object3D = body,
  ) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    if (depth)
      pieces.push({
        mesh,
        home: mesh.position.clone(),
        dir: new T.Vector3(x * 0.18, y * 0.35, depth),
      })
    return mesh
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    depth = 0,
  ) {
    return add(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z, depth)
  }
  box(5.85, 2.86, 0.54, 0.27, purple, 0, 0, -0.21, -1.3)
  box(5.87, 2.88, 0.15, 0.075, chrome, 0, 0, 0.02, -0.65)
  box(5.9, 2.91, 0.54, 0.27, pearl, 0, 0, 0.33)
  box(3.48, 2.45, 0.16, 0.08, chrome, 0, 0, 0.61, 0.52)
  box(3.39, 2.36, 0.15, 0.075, dark, 0, 0, 0.66, 0.64)
  const display = document.createElement('canvas')
  display.width = 240
  display.height = 150
  const ctx = display.getContext('2d')!
  const tex = new T.CanvasTexture(display)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  add(
    new T.PlaneGeometry(3.12, 1.96),
    new T.MeshBasicMaterial({ map: tex }),
    0,
    0,
    0.741,
    0.8,
  )
  function pixels(t: number) {
    const grad = ctx.createLinearGradient(0, 0, 0, 150)
    grad.addColorStop(0, '#120d25')
    grad.addColorStop(1, '#4820ae')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 240, 150)
    ctx.fillStyle = '#eceaff'
    for (let j = 0; j < 44; j++)
      ctx.fillRect(
        (j * 53 + 240 - ((t * 6) % 240)) % 240,
        (j * j * 7) % 125,
        1,
        1,
      )
    ctx.font = 'bold 11px monospace'
    ctx.fillText('KWU', 10, 16)
    ctx.fillText('LV.15', 195, 16)
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = '#ff581a'
      ;['01010', '11111', '01110', '00100'].forEach((row, j) =>
        [...row].forEach((v, i) => {
          if (v === '1') ctx.fillRect(43 + k * 13 + i * 2, 8 + j * 2, 2, 2)
        }),
      )
    }
    ctx.font = '1000 56px Arial Black, Arial'
    ctx.textAlign = 'center'
    for (let j = 4; j >= 0; j--) {
      ctx.fillStyle = j ? '#fd5315' : '#fff7e7'
      ctx.fillText(progress > 0.5 ? 'KWU' : 'START', 120, 84 + j, 209)
    }
    ctx.font = 'bold 12px monospace'
    ctx.fillStyle = '#ffc8a6'
    ctx.fillText(progress > 0.5 ? 'LIKELION 15TH' : '▶ PRESS PLAY', 120, 110)
    ctx.textAlign = 'left'
    for (let i = 0; i < 240; i += 8) {
      ctx.fillStyle = '#9166ff'
      ctx.fillRect(i, 146 - ((i * 17) % 19), 8, 22)
    }
    ctx.fillStyle = '#07091b30'
    for (let i = 0; i < 150; i += 3) ctx.fillRect(0, i, 240, 1)
    tex.needsUpdate = true
  }
  function knob(x: number, y: number, r: number, m: T.Material) {
    add(
      new T.CylinderGeometry(r, r, 0.08, 48),
      dark,
      x,
      y,
      0.6,
      0.22,
    ).rotation.x = Math.PI / 2
    add(
      new T.CapsuleGeometry(r * 0.82, 0.045, 8, 40),
      m,
      x,
      y,
      0.715,
      1.35,
    ).scale.z = 0.68
  }
  knob(2.12, -0.14, 0.265, orange)
  knob(2.57, 0.17, 0.265, orange)
  box(0.89, 0.315, 0.22, 0.065, dark, -2.31, 0.04, 0.69, 1.22)
  box(0.315, 0.89, 0.221, 0.065, dark, -2.31, 0.04, 0.69, 1.22)
  for (const side of [-1, 1]) {
    box(0.94, 0.23, 0.39, 0.1, orange, side * 2, 1.46, -0.12, -0.9)
    for (let j = -2; j <= 2; j++)
      box(
        0.043,
        0.28,
        0.035,
        0.016,
        dark,
        side * 2.29 + j * 0.115,
        -0.87,
        0.6,
        0.12,
      ).rotation.z = -0.28
    for (const y of [-1.12, 1.12]) knob(side * 2.64, y, 0.069, chrome)
  }
  for (let j = 0; j < 3; j++)
    knob(-2.46 + j * 0.157, 0.88, 0.052, j === 0 ? orange : purple)
  const curve = new T.CatmullRomCurve3(
    [
      [-11, 2, 1],
      [-6, -1.7, 1],
      [-3, -2.45, 1],
      [1, -2.1, 1.6],
      [5, 0, -2],
      [3, 2, -3],
      [-1, 2, -2],
      [0, 1.44, 0],
    ].map((p) => new T.Vector3(...p)),
  )
  add(new T.TubeGeometry(curve, 180, 0.052, 12), chrome, 0, 0, 0)
  box(0.32, 0.4, 0.32, 0.05, dark, 0, 1.54, 0)
  function spark() {
    const shape = new T.Shape()
    shape.moveTo(0, 1)
    shape.quadraticCurveTo(0.09, 0.1, 0.88, 0)
    shape.quadraticCurveTo(0.09, -0.1, 0, -1)
    shape.quadraticCurveTo(-0.09, -0.1, -0.88, 0)
    shape.quadraticCurveTo(-0.09, 0.1, 0, 1)
    return new T.ExtrudeGeometry(shape, {
      depth: 0.13,
      bevelThickness: 0.07,
      bevelSize: 0.065,
      bevelSegments: 6,
    })
  }
  const stars = [
    [-3.65, 1.26, 0.59],
    [3.66, -0.96, 0.46],
    [4.15, -0.37, 0.17],
    [-4.48, 0.83, 0.18],
  ].map(([x, y, s], i) => {
    const star = add(spark(), i === 1 ? orange : chrome, x, y, 1, 0, scene)
    star.scale.setScalar(s)
    return star
  })
  let mx = 0,
    my = 0,
    t = 0,
    last = 0,
    frame = 0,
    progress = 0
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = Math.max(13.7, 14.7 / camera.aspect)
    camera.updateProjectionMatrix()
    render()
  }
  window.addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
  })
  const start = document.querySelector<HTMLElement>('.start')!
  function render() {
    const p = progress
    start.style.visibility = p > 0.45 ? 'hidden' : 'visible'
    body.rotation.set(
      -0.21 + my * 0.34 + 0.58 * p,
      -0.31 + mx * 0.46 + Math.sin(t * 0.58) * 0.11 - 0.98 * p,
      0.24 + Math.sin(t * 0.75) * 0.04 - 0.53 * p,
    )
    body.position.y =
      (camera.aspect < 0.85 ? 0.065 : 0.084) * camera.position.z * 0.55 -
      Math.sin(t * 1.35) * 0.07
    for (const { mesh, home, dir } of pieces)
      mesh.position.copy(home).addScaledVector(dir, p)
    stars.forEach((s, i) => {
      if (camera.aspect < 1.1) {
        s.position.x = [-2.5, 2.32, 3.12, -3.28][i]
        s.position.y =
          [2.25, -2.12, -1.68, 1.84][i] +
          body.position.y +
          Math.sin(t * 1.6 + i) * 0.14
      } else {
        s.position.x = [-3.65, 3.66, 4.15, -4.48][i]
        s.position.y =
          [1.26, -0.96, -0.37, 0.83][i] +
          body.position.y +
          Math.sin(t * 1.6 + i) * 0.14
      }
      s.rotation.set(
        0.21,
        Math.sin(t + i) * 0.64 + t * 0.25 + p * 3,
        i * 0.42 - 0.28,
      )
    })
    pixels(t)
    renderer.render(scene, camera)
  }
  function loop(now: number) {
    frame = 0
    if (!isPlaying() || !visible || document.hidden) return
    const ease = 1 - Math.exp(-Math.min(500, now - last) / 100)
    t += Math.min(0.05, (now - last) / 1000)
    last = now
    progress +=
      (T.MathUtils.clamp(scrollY / (canvas.clientHeight * 0.54), 0, 1) -
        progress) *
      ease
    render()
    frame = requestAnimationFrame(loop)
  }
  let visible = true
  function wake() {
    if (!frame) frame = requestAnimationFrame(loop)
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    wake()
  }).observe(canvas)
  new MutationObserver(wake).observe(motion, { attributes: true })
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('resize', resize)
  resize()
  canvas.parentElement!.classList.add('ready')
  wake()
}
