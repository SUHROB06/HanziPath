import { expect, test } from '@playwright/test'

test('homepage loads, shows the path, and defers the lesson catalog', async ({ page }) => {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  const html = await (await page.request.get('/')).text()
  expect(html).toContain('HanziPath')
  expect(html).not.toMatch(/curriculum-[^"]+\.js/)
  expect(html).toContain('rel="modulepreload"')

  const catalogResponse = page.waitForResponse(
    response => response.url().includes('/assets/curriculum-') && response.ok(),
  )
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await catalogResponse

  await expect(page).toHaveTitle('HanziPath — 汉字之路')
  await expect(page.locator('h1')).toContainText('Изучай китайский системно')
  await expect(page.locator('h1 em')).toHaveText('汉字之路')
  await expect(page.getByText('Твой путь от первых иероглифов к уверенному владению китайским.')).toBeVisible()
  await expect(page.locator('img.hero-photo')).toBeVisible()

  const nav = page.locator('button.navitem')
  await expect(nav.filter({ hasText: 'Главная' })).toBeVisible()
  await expect(nav.filter({ hasText: 'Уроки' })).toBeVisible()
  await expect(nav.filter({ hasText: 'Словарь' })).toBeVisible()
  await expect(nav.filter({ hasText: 'Карточки' })).toBeVisible()

  expect(pageErrors, pageErrors.join('\n')).toEqual([])
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
})
