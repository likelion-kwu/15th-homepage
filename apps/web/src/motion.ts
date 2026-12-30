import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
if (!document.querySelector('.rig')) {
  let smooth: Lenis | undefined
  function sync() {
    smooth?.destroy()
    if (!reduced.matches)
      smooth = new Lenis({
        autoRaf: true,
        lerp: 0.105,
        anchors: true,
        prevent: (node) => node.tagName === 'DIALOG',
      })
  }
  sync()
  reduced.addEventListener('change', sync)
}
const count = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue
    count.unobserve(e.target)
    const n = Number(e.target.getAttribute('data-goal'))
    const start = performance.now()
    function tick(now: number) {
      const f =
        reduced.matches ||
        document.documentElement.classList.contains('motion-off')
          ? 1
          : Math.min(1, Math.max(0, (now - start) / 1350))
      e.target.textContent = Math.round(n * (1 - (1 - f) ** 3)).toLocaleString(
        'en-US',
      )
      if (f < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
})
document.querySelectorAll('[data-goal]').forEach((n) => count.observe(n))
