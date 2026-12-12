import assert from 'node:assert/strict'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const path = 'dist/index.html'
const html = await readFile(path, 'utf8')
assert.deepEqual(await readdir('dist'), ['index.html'], 'The offline build must contain one file')
assert.ok(
  !/<(?:script|img|link)\b[^>]*(?:src|href)="(?!data:)/i.test(html),
  'External asset in offline build'
)
const styles = html.match(/<style[^>]*>([\s\S]*?)<\/style>/g).join('')
for (const match of styles.matchAll(/url\(["']?([^"')]+)/g))
  assert.ok(match[1].startsWith('data:'), 'External stylesheet asset')
assert.ok(html.includes('data:image/webp;base64,'))
assert.ok(html.includes('data:font/woff2;base64,'))
console.log('Verified standalone HTML with inline art, scripts and fonts')
if (process.argv.includes('--copy')) {
  const licenses = await Promise.all(
    [
      'three',
      '@fontsource/italianno',
      '@fontsource-variable/cormorant-garamond',
      '@fontsource-variable/nunito-sans',
    ].map(async (name) => {
      const content = await readFile('node_modules/' + name + '/LICENSE', 'utf8')
      return name + '\n' + content
    })
  )
  await writeFile(
    'Larkspur House.html',
    html + '\n<!--\n' + licenses.join('\n\n').replaceAll('--', '- -') + '\n-->\n'
  )
  console.log('Ready to give · Larkspur House.html')
}
