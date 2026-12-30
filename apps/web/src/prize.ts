// The eight toys share one four-column transparent sprite sheet.
const prize = document.querySelector<HTMLCanvasElement>('.prize')!
const pen = prize.getContext('2d')!
const atlas = new Image()
const index = Math.floor(Math.random() * 8)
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
