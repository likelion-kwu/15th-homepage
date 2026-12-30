// Local units are relative to the suspended toy's height.
export function drawClaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  tilt: number,
  open: number,
  front: boolean,
  ceiling: number,
) {
  const c = ctx
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size / 300, size / 300)
  const chrome = (left: number, width: number) => {
    const gradient = c.createLinearGradient(left, 0, left + width, 0)
    ;[
      '#282534',
      '#a8afc6',
      '#fffdf3',
      '#858899',
      '#393849',
      '#d9dfef',
      '#ffefe2',
      '#575664',
    ].forEach((color, i) => gradient.addColorStop(i / 7, color))
    return gradient
  }
  function rod(x: number, y: number, w: number, h: number, r = 2) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = chrome(x, w)
    c.fill()
    c.strokeStyle = '#201e3355'
    c.lineWidth = 0.8
    c.stroke()
  }
  function bolt(x: number, y: number) {
    c.fillStyle = chrome(x - 4, 8)
    c.beginPath()
    c.arc(x, y, 4, 0, 2 * Math.PI)
    c.fill()
    c.stroke()
  }
  if (!front) {
    const length = ((y - ceiling) * 300) / size
    rod(-5, -length, 10, length + 8)
    rod(-3, 54, 6, 115)
    rod(-6, 155, 12, 26)
  } else {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.save()
      c.translate(0, 78)
      c.rotate((1 - open) * 0.51)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(36, -12)
      c.bezierCurveTo(102, -2, 130, 12, 138, 76)
      c.strokeStyle = '#434252'
      c.lineWidth = 13
      c.stroke()
      c.strokeStyle = chrome(0, 142)
      c.lineWidth = 11
      c.stroke()
      c.strokeStyle = '#ffffffad'
      c.lineWidth = 1.6
      c.stroke()
      c.save()
      c.translate(138, 77)
      c.rotate(-0.09)
      c.fillStyle = '#eceaf2'
      c.beginPath()
      c.roundRect(-8, -5, 16, 34, 6)
      c.fill()
      c.strokeStyle = '#88889b'
      c.stroke()
      c.restore()
      const elbowX =
        36 * Math.cos((1 - open) * 0.51) + 12 * Math.sin((1 - open) * 0.51)
      const elbowY =
        78 + 36 * Math.sin((1 - open) * 0.51) - 12 * Math.cos((1 - open) * 0.51)
      c.restore()
      c.save()
      c.translate(0, 29)
      c.rotate(-1.57)
      rod(-6, 0, 12, 34)
      c.restore()
      c.save()
      c.translate(33, 29)
      c.rotate(-Math.atan2(elbowX - 33, elbowY - 29))
      rod(-7, -6, 14, Math.hypot(elbowX - 33, elbowY - 29) + 12, 6)
      c.restore()
      bolt(33, 29)
      bolt(elbowX, elbowY)
      c.restore()
    }
    rod(-6, 42, 12, 41)
    rod(-16, 64, 32, 23)
    rod(-18, -10, 36, 68)
    for (const h of [-12, 14, 39]) rod(-21, h, 42, 8)
  }
  c.restore()
}
