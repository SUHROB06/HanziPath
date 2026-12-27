import { expect, test } from '@playwright/test'
import { AppPage } from './pages/app'
import { LessonsPage } from './pages/lessons'

test('lessons section lists HSK 2.0 level 1 and opens the first lesson', async ({ page }) => {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  const app = new AppPage(page)
  const lessons = new LessonsPage(page)

  await app.open()
  await app.openSection('Уроки')

  await expect(lessons.heading()).toBeVisible()
  await expect(page.getByText('Авторская программа по темам твоих книг.')).toBeVisible()
  await expect(lessons.standard('HSK 2.0')).toBeVisible()
  await expect(lessons.standard('HSK 3.0')).toBeVisible()

  const levelOne = lessons.level('HSK 2.0 · 1')
  await expect(levelOne).toBeVisible()
  await expect(levelOne).toContainText('7')
  await expect(levelOne).toContainText('0/7')

  await expect(lessons.lessonCard('Первое знакомство')).toBeVisible()
  await expect(lessons.lessonCard('Первое знакомство')).toContainText('25 новых слов')
  await expect(lessons.loadError()).toHaveCount(0)

  await lessons.openLesson('Первое знакомство')

  await expect(lessons.openedTitle('Первое знакомство')).toBeVisible()
  await expect(page.getByText('Часть 1 · Урок 1')).toBeVisible()
  await expect(lessons.firstWord()).toBeVisible()
  await expect(lessons.back()).toBeVisible()

  expect(pageErrors, pageErrors.join('\n')).toEqual([])
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
})
