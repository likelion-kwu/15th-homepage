// The eight toys share one four-column transparent sprite sheet.
const prize = document.querySelector<HTMLCanvasElement>('.prize')!
const pen = prize.getContext('2d')!
const atlas = new Image()
const index = Math.floor(Math.random() * 8)
// Head centre (% of tile), jaw angle and resting tilt (degrees).
const grips = [
  [57.5, 21, 2, -4], // lion
  [55, 22, 6, -3], // dragon
  [56, 21, -4, -3], // hedgehog
  [66, 28, 16, -12], // duck
  [51, 24, 8, 0], // droplet
  [54, 23, 5, -4], // wolf
  [53, 21, -5, -2], // blossom
  [58, 32, 0, -5], // sprout
]
const [x, y, jawAngle, tilt] = grips[index]
prize.parentElement!.style.setProperty('--close', jawAngle + 'deg')
prize.style.left = 50 - x + '%'
prize.style.top = 22 - y + '%'
prize.style.transformOrigin = x + '% ' + y + '%'
prize.style.setProperty('--tilt', tilt + 'deg')
atlas.onload = () => {
  const w = atlas.width / 4,
    h = atlas.height / 2
  pen.drawImage(
    atlas,
    (index % 4) * w,
    Math.floor(index / 4) * h,
    w,
    h,
    0,
    0,
    440,
    440,
  )
  const pixels = pen.getImageData(0, 0, 440, 440)
  for (let j = 3; j < pixels.data.length; j += 4)
    pixels.data[j] = (pixels.data[j] - 108) * 1.8
  pen.putImageData(pixels, 0, 0)
  prize.dataset.toy = String(index)
}
atlas.fetchPriority = 'high'
atlas.src = '/toys.webp'
