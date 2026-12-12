import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
import { newSave } from '../src/state.js'
const dir = process.env.SHOTS || 'screenshots'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() !== 'debug') console.log(m.text().slice(0, 200))
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  const shot = async (name) => {
    await page.waitForTimeout(450)
    await page.screenshot({ path: resolve(dir, name + '.png') })
  }
  const action = (a) =>
    page
      .locator('[data-a="' + a + '"]')
      .first()
      .click()
  await shot('title')
  const ids = Array.from({ length: 18 }, (_, i) => i)
  const s = {
    ...newSave(),
    started: true,
    unlocked: 6,
    grown: ids,
    seeds: ids,
    clues: Array.from({ length: 54 }, (_, i) => i),
  }
  await page.evaluate((data) => localStorage.setItem('larkspur-house.v1', JSON.stringify(data)), s)
  await page.reload()
  await action('begin')
  for (let i = 0; i < 6; i++) {
    await action('map')
    await action('travel:' + i)
    await shot('chapter-' + i)
    if (i === 0 || i === 2) {
      await action('map')
      await action('warp:0')
      await shot('side-' + i)
    }
  }
  await action('gate')
  await action('end')
  await shot('ending')
  await action('close')
  await action('journal')
  await shot('journal')
  await action('close')
  await action('map')
  await action('warp:3')
  await shot('terrace')
  await action('window')
  await shot('glass')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobile-glass')
  await action('close')
  await shot('mobile')
  await action('journal')
  await shot('mobile-journal')
} finally {
  await browser.close()
}
