import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  const tap = async (a) =>
    page
      .locator('[data-a="' + a + '"]')
      .first()
      .tap()
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await tap('begin')
  await tap('close')
  await tap('journal')
  await tap('find:seed:0')
  await page.getByRole('button', { name: 'Sunbutton seeds' }).tap()
  await tap('close')
  await tap('map')
  await tap('warp:1')
  await page.locator('.where b').filter({ hasText: 'Sun Court' }).waitFor()
  const client = await page.context().newCDPSession(page)
  const walk = async (key, until) => {
    const bounds = await page.locator('[data-walk="' + key + '"]').boundingBox()
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: bounds.x + 16, y: bounds.y + 16 }],
    })
    await page.locator('.where b').filter({ hasText: until }).waitFor()
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await walk('KeyS', 'Garden Terrace')
  await walk('KeyW', 'Sun Court')
  await tap('map')
  await tap('warp:0')
  await page.locator('.where b').filter({ hasText: 'Fern Room' }).waitFor()
  await tap('journal')
  await tap('find:tool:0')
  await page.getByRole('button', { name: 'Sun dial' }).tap()
  await tap('adjust:0:0:1')
  await tap('adjust:1:0:1')
  await tap('adjust:2:0:2')
  await tap('grow')
  await page.locator('.flower').waitFor()
  await tap('close')
  await page.reload()
  await tap('begin')
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('larkspur-house.v1')))
  assert.deepEqual(state.grown, [0])
  assert.deepEqual(errors, [])
  console.log('Touch play verified · seed, terrace, return, room travel, growing, save and reload')
} finally {
  await browser.close()
}
