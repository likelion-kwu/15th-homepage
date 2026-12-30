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
test('집게 이동과 인형 관절', async ({ page }) => {
  await page.goto('/')
  const rig = page.locator('.rig')
  await expect
    .poll(() => rig.evaluate((el) => el.style.getPropertyValue('--rest')))
    .toBe('0%')
  await expect
    .poll(
      async () => {
        await page.mouse.move(1100, 310)
        return rig.evaluate((el) =>
          Math.abs(parseFloat(el.style.getPropertyValue('--joint1'))),
        )
      },
      { intervals: [50] },
    )
    .toBeGreaterThan(0.035)
  const joints = await rig.evaluate((el) =>
    Array.from({ length: 5 }, (_, i) =>
      el.style.getPropertyValue('--joint' + i),
    ),
  )
  expect(new Set(joints).size).toBe(5)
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
    const motion = page.locator('#motion')
    await expect(motion).toHaveAttribute('aria-pressed', 'false')
    await motion.click()
    await expect(motion).toHaveAttribute('aria-pressed', 'true')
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
