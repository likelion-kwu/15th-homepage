const canvas = document.querySelector('canvas')!
const motion = document.querySelector<HTMLButtonElement>('#motion')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let play = !reduced.matches
function toggle(value: boolean) {
  play = value
  motion.setAttribute('aria-pressed', String(play))
}
toggle(play)
motion.onclick = () => {
  toggle(!play)
  if (scrollY < canvas.clientHeight * 0.55)
    window.scrollTo({ top: 0, behavior: 'instant' })
}
reduced.onchange = () => toggle(!reduced.matches)
if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  import('./consoleScene').then(({ init }) => init(canvas, motion, () => play))
}
