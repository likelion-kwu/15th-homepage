import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
let smooth: Lenis | undefined
const canvas = document.querySelector('canvas')!
const motion = document.querySelector<HTMLButtonElement>('#motion')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let play = !reduced.matches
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
}
toggle(play)
motion.onclick = () => {
  toggle(!play)
}
reduced.onchange = () => toggle(!reduced.matches)
if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  import('./consoleScene').then(({ init }) => init(canvas, motion, () => play))
}
