import { expect, test } from '@playwright/test'
import { AppPage } from './pages/app'

test('homepage loads, shows the path, and defers the lesson catalog', async ({ page }) => {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  const app = new AppPage(page)
  const html = await app.html()
  expect(html).toContain('HanziPath')
  expect(html).not.toMatch(/curriculum-[^"]+\.js/)
  expect(html).toContain('rel="modulepreload"')

  const catalogResponse = page.waitForResponse(
    response => response.url().includes('/assets/curriculum-') && response.ok(),
  )
  await app.open()
  expect(page.url()).toContain('127.0.0.1:4173')
  await catalogResponse

  await expect(page).toHaveTitle('HanziPath — 汉字之路')
  await expect(page.locator('h1')).toContainText('Изучай китайский системно')
  await expect(page.locator('h1 em')).toHaveText('汉字之路')
  await expect(page.getByText('Твой путь от первых иероглифов к уверенному владению китайским.')).toBeVisible()
  await expect(page.locator('img.hero-photo')).toBeVisible()

  await expect(app.nav('Главная')).toBeVisible()
  await expect(app.nav('Уроки')).toBeVisible()
  await expect(app.nav('Словарь')).toBeVisible()
  await expect(app.nav('Карточки')).toBeVisible()

  expect(pageErrors, pageErrors.join('\n')).toEqual([])
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
})
