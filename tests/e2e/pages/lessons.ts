import type { Page } from '@playwright/test'

/** Lessons screen and an opened lesson. Selectors only, no assertions. */
export class LessonsPage {
  private page: Page
  constructor(page: Page) { this.page = page }

  heading() {
    return this.page.getByRole('heading', { name: 'Уроки по уровням HSK' })
  }

  standard(label: string) {
    return this.page.getByRole('button', { name: label }).first()
  }

  level(label: string) {
    return this.page.locator('button.course-level').filter({ hasText: label })
  }

  lessonCard(title: string) {
    return this.page.locator('article.course-lesson-card').filter({ hasText: title })
  }

  async openLesson(title: string) {
    await this.lessonCard(title).getByRole('button', { name: `Открыть урок: ${title}` }).click()
  }

  openedTitle(title: string) {
    return this.page.getByRole('heading', { level: 2, name: title })
  }

  firstWord() {
    return this.page.locator('.lesson-word').first()
  }

  back() {
    return this.page.getByRole('button', { name: '‹ Все уроки' })
  }

  loadError() {
    return this.page.getByText('Не удалось загрузить уроки')
  }
}
