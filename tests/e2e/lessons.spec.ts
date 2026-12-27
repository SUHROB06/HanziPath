import { expect, test } from '@playwright/test'

test('lessons section lists HSK 2.0 level 1 and opens the first lesson', async ({ page }) => {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  await page.goto('/')
  await page.locator('button.navitem').filter({ hasText: 'Уроки' }).click()

  await expect(page.getByRole('heading', { name: 'Уроки по уровням HSK' })).toBeVisible()
  await expect(page.getByText('Авторская программа по темам твоих книг.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'HSK 2.0' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'HSK 3.0' }).first()).toBeVisible()

  const levelOne = page.locator('button.course-level').filter({ hasText: 'HSK 2.0 · 1' })
  await expect(levelOne).toBeVisible()
  await expect(levelOne).toContainText('7')
  await expect(levelOne).toContainText('0/7')

  const firstLesson = page.locator('article.course-lesson-card').filter({ hasText: 'Первое знакомство' })
  await expect(firstLesson).toBeVisible()
  await expect(firstLesson).toContainText('25 новых слов')
  await expect(page.getByText('Не удалось загрузить уроки')).toHaveCount(0)

  await firstLesson.getByRole('button', { name: 'Открыть урок: Первое знакомство' }).click()

  await expect(page.getByRole('heading', { level: 2, name: 'Первое знакомство' })).toBeVisible()
  await expect(page.getByText('Часть 1 · Урок 1')).toBeVisible()
  await expect(page.locator('.lesson-word').first()).toBeVisible()
  await expect(page.getByRole('button', { name: '‹ Все уроки' })).toBeVisible()

  expect(pageErrors, pageErrors.join('\n')).toEqual([])
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
})
