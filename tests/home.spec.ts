import { test, expect } from '@playwright/test'
test('활동 사진 전환과 프로젝트 순환', async ({ page }) => {
  await page.goto('/')
  await page.locator('.choices button').nth(1).click()
  await expect(page.locator('.photos figure:visible')).toContainText(
    '파트별 세션',
  )
  await page.locator('.rail').scrollIntoViewIfNeeded()
  const center = page.locator('.slide[data-slot="0"] h3')
  await expect(center).toHaveText('HEY')
  await expect(center).toHaveText('Filaby', { timeout: 5500 })
  await page.getByLabel('프로젝트 자동 재생').click()
  await page.getByLabel('이전 프로젝트').click()
  await page.getByLabel('이전 프로젝트').click()
  await expect(center).toHaveText('알콩달콩')
  await page.locator('.slide[data-slot="0"]').click()
  await expect(page.getByRole('dialog', { name: '알콩달콩' })).toBeVisible()
})
test('인형뽑기 이동, 투입, 하강', async ({ page }) => {
  await page.goto('/')
  const c = page.locator('.playfield')
  await expect(c).toHaveAttribute('data-held', '사자')
  const x = async () => Number(await c.getAttribute('data-x'))
  await expect.poll(x).toBeGreaterThan(0)
  const initial = await x()
  await page.mouse.move(100, 250)
  expect(await x()).toBe(initial)
  await page.getByLabel('오른쪽 이동').hover()
  await page.mouse.down()
  await expect.poll(x).toBeGreaterThan(initial + 30)
  await page.mouse.up()
  const released = await x()
  await expect.poll(x).toBeGreaterThan(released + 2)
  await page.locator('#coin').click()
  await expect(c).toHaveAttribute('data-count', '7')
  await c.evaluate((el) => {
    const states: string[] = []
    new MutationObserver(() => {
      states.push(el.getAttribute('data-state')!)
      el.setAttribute('data-observed', states.join(' '))
    }).observe(el, { attributeFilter: ['data-state'] })
  })
  await page.locator('#lower').click()
  await expect(c).toHaveAttribute(
    'data-observed',
    'descending closing lifting ready',
    { timeout: 9000 },
  )
})
for (const [width, height] of [
  [320, 640],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1280, 720],
  [1440, 900],
]) {
  test('지원자 탐색 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    await page.locator('.start').click()
    await expect(page).toHaveURL(/#about$/)
    await page.locator('.brand').click()
    await expect(
      page.getByRole('button', { name: 'INSERT COIN' }),
    ).toBeVisible()
    async function go(name: string) {
      if (width <= 900) await page.locator('.menu').click()
      await page.locator('nav a[href="/' + name + '"]').click()
      await expect(page).toHaveURL(new RegExp('/' + name + '/?$'))
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    }
    await go('about')
    await expect(page.locator('.values article')).toHaveCount(3)
    await expect(page.locator('.figures strong')).toHaveCount(4)
    await go('tracks')
    await page.getByText('Frontend', { exact: false }).first().click()
    await page.locator('#tracks details[open] .more').click()
    await expect(page).toHaveURL(/\/curriculum\/frontend\/?$/)
    for (const part of ['frontend', 'backend', 'design']) {
      await page.locator('.switch a[href="/curriculum/' + part + '"]').click()
      await expect(page.locator('.chapter')).toHaveCount(7)
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    }
    await go('projects')
    await expect(page.locator('.features li')).toHaveCount(122)
    await expect(page.locator('.mag figure')).toHaveCount(5)
    const dialog = page.getByRole('dialog')
    await page.locator('#group14 article button').first().click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: '13기', exact: true }).click()
    await expect(page.locator('#group13 article:visible')).toHaveCount(17)
    await page.locator('#group13 article:last-child > button').click()
    await dialog.getByRole('button', { name: '닫기' }).click()
    await expect(dialog).toHaveCount(0)
    await go('team')
    await expect(page.locator('#team .pending')).toHaveCount(2)
    await go('faq')
    await page.locator('#faq summary').first().click()
    await expect(page.locator('#faq details[open]')).toHaveCount(1)
    await page.locator('header .pill').click()
    await expect(page).toHaveURL(/\/recruit\/?$/)
    await expect(page.locator('#recruit dd')).toHaveText([
      '준비 중',
      '준비 중',
      '준비 중',
    ])
    await expect(page.locator('#recruit a.pill')).toHaveAttribute(
      'href',
      /^https:\/\//,
    )
  })
}
