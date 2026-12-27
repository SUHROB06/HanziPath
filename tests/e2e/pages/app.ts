import type { Page } from '@playwright/test'

/** Shell shared by every screen: navigation and the document. */
export class AppPage {
  private page: Page
  constructor(page: Page) { this.page = page }

  async open() {
    await this.page.goto('/')
  }

  nav(label: string) {
    return this.page.locator('button.navitem').filter({ hasText: label })
  }

  async openSection(label: string) {
    await this.nav(label).click()
  }

  async html() {
    return (await this.page.request.get('/')).text()
  }
}
