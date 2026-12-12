import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { plants } from '../src/story.js'
import { walkthrough } from '../tests/walkthrough.js'
import { gateCode } from '../src/puzzles.js'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: process.env.SOFTWARE_GL ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : [],
})
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, reducedMotion: 'reduce' })
page.setDefaultTimeout(process.env.SOFTWARE_GL ? 20000 : 6500)
const problems = []
page.on('pageerror', (e) => {
  console.error(e)
  problems.push(e)
})
page.on('console', (m) => {
  if (m.type() === 'error') problems.push(m.text())
})
const action = (a) =>
  page
    .locator('[data-a="' + a + '"]')
    .first()
    .click()
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('larkspur-house.v1')))
try {
  if (process.env.SOFTWARE_GL) {
    await page.setViewportSize({ width: 960, height: 600 })
    await page.addInitScript(() =>
      localStorage.setItem('larkspur-house.v1.prefs', JSON.stringify({ lighting: false, sound: false }))
    )
  }
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await action('begin')
  await action('close')
  console.log('Reached Glasshouse')
  await page.getByRole('button', { name: 'Sunbutton seeds' }).click()
  console.log('Collected packet')
  await action('close')
  await page.getByRole('button', { name: 'Sun dial' }).click()
  await action('adjust:0:0:1')

  await action('close')
  await action('journal')
  await action('find:clue:0')
  await page.getByRole('button', { name: 'Potting diary' }).click()
  await action('close')
  await page.reload()
  await action('begin')
  assert.deepEqual((await save()).clues, [0])
  assert.deepEqual((await save()).seeds, [0])
  assert.equal((await save()).work[0][0], 'East')
  console.log('Reload passed')
  if (process.argv.includes('--all')) {
    await action('pause')
    await action('settings')
    await action('toggle:motion')
    await action('close')
    const clickPin = (name) => page.getByRole('button', { name, exact: true }).click()
    const invoke = (a) =>
      page
        .locator('[data-a="' + a + '"]')
        .first()
        .evaluate((b) => b.click())
    for (let ch = 0; ch < 6; ch++) {
      console.log('Chapter', ch + 1)
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/room-' + ch + '.png' })
      await action('window')
      for (let k = 0; k < 12 && !(await page.locator('.wg-done').count()); k++) {
        await page.locator('[data-wg=hint]').click()
        await page.locator('.wg-stud').click()
      }
      assert.equal(await page.locator('.wg-done').count(), 1)
      await action('close')
      for (const p of plants.slice(ch * 3, ch * 3 + 3)) {
        console.log(' ', p.name)
        async function locate(kind, index, name) {
          await action('journal')
          await action('journal:' + p.id)
          await action('find:' + kind + ':' + index)
          await clickPin(name)
        }
        if (p.id !== 0) {
          await locate('seed', p.id, p.name + ' seeds')
          await action('close')
        }
        for (const q of p.clues) {
          if (q.id !== 0) {
            await locate('clue', q.id, q.title)
            await action('close')
          }
        }
        await locate('tool', p.id, p.tool)
        for (const [i, c] of p.controls.entries()) {
          await invoke('reset:' + i)
          const steps = walkthrough[p.id][i]
          if (c.type === 'dial') await invoke('adjust:' + i + ':0:' + steps)
          else if (['mix', 'gear'].includes(c.type)) {
            for (const [j, n] of [...steps].entries())
              for (let k = 0; k < +n; k++) await invoke('adjust:' + i + ':' + j + ':1')
          } else for (const n of steps) await invoke('adjust:' + i + ':' + (+n - 1) + ':1')
        }
        await action('grow')
        await page.locator('.flower').waitFor()
        await action('close')
      }
      await action('gate')
      for (const [j, n] of [...gateCode(ch)].entries())
        for (let k = 0; k < +n; k++) await invoke('lock:' + j + ':1')
      await action('unlock')
      const memorySteps = [
        [0, 2, 6],
        [0, 2, 1, 4, 2, 4],
        [8, 4, 5, 6, 10, 11, 7, 3],
        [1, 7, 8, 14],
        [16, 18],
        [1, 0, 0, 0, 1, 1, 0, 1, 0, 1],
      ]
      if (process.env.SHOTS)
        await page.screenshot({ path: process.env.SHOTS + '/drawer-' + ch + '.png' })
      for (const n of memorySteps[ch]) await invoke('piece:' + n)
      await action('recall')
      await page.locator('.reveal').waitFor()
      if (ch === 5) await action('end')
      if (ch !== 5) {
        await action('next:' + (ch + 1))
        await action('close')
      }
    }
    await page.locator('.end').waitFor()
    const final = await save()
    for (const [key, n] of Object.entries({ clues: 54, restored: 6, seeds: 18, grown: 18 }))
      assert.equal(final[key].length, n)
    assert.equal(final.unlocked, 6)
    console.log('Ending reached with all plants, windows and clues')
  }
  assert.deepEqual(problems, [])
} catch (e) {
  console.error('Page errors', problems)
  console.error(await page.locator('body').innerText())
  throw e
} finally {
  await browser.close()
}
