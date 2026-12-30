document.querySelectorAll('.block h2').forEach((heading) => {
  heading.setAttribute(
    'aria-label',
    heading.textContent!.trim().replace(/\s+/g, ' '),
  )
  let index = 0
  for (const node of Array.from(heading.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE) continue
    const line = document.createDocumentFragment()
    for (const word of node.textContent!.trim().split(/\s+/)) {
      if (!word) continue
      const group = document.createElement('span')
      group.className = 'word'
      for (const letter of word) {
        const glyph = document.createElement('span')
        glyph.textContent = letter
        glyph.style.setProperty('--delay', index++ * 38 + 'ms')
        group.append(glyph)
      }
      line.append(group, ' ')
    }
    line.lastChild?.remove()
    node.replaceWith(line)
  }
})
