import { test, expect } from '@playwright/test'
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
    await expect(page.locator('#team .pending')).toHaveCount(2)
    await expect(page.locator('#recruit dd')).toHaveText([
      '준비 중',
      '준비 중',
      '준비 중',
    ])
    await page.locator('.start').click()
    await expect(page).toHaveURL(/#about$/)
    await page.locator('.brand').click()
    await expect(page.locator('.lessons li')).toHaveCount(21)
    await expect(page.locator('.features li')).toHaveCount(122)
    await expect(page.locator('.mag figure')).toHaveCount(5)
    const motion = page.locator('#motion')
    await expect(motion).toHaveAttribute('aria-pressed', 'false')
    await motion.click()
    await expect(motion).toHaveAttribute('aria-pressed', 'true')
    if (width <= 900) await page.locator('.menu').click()
    await page.locator('nav a[href="#projects"]').click()
    await expect(page).toHaveURL(/#projects$/)
    const dialog = page.getByRole('dialog')
    await page.locator('#group14 article button').first().click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: '13기', exact: true }).click()
    await expect(page.locator('#group13 article:visible')).toHaveCount(17)
    await page.locator('#group13 article:last-child > button').click()
    await dialog.getByRole('button', { name: '닫기' }).click()
    await expect(dialog).toHaveCount(0)
    await page.locator('#faq summary').first().click()
    await expect(page.locator('#faq details[open]')).toHaveCount(1)
    await page.locator('header .pill').click()
    await expect(page).toHaveURL(/#recruit$/)
    await expect(page.locator('#recruit a')).toHaveAttribute(
      'href',
      /^https:\/\//,
    )
  })
}
