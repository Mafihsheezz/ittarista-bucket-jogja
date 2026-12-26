// Membuat src/components/ui/icons-data.ts dari paket @material-symbols/svg-400.
// Pakai: npm i -D @material-symbols/svg-400  lalu  node scripts/gen-icons.mjs nama_ikon_baru ...
// Ikon yang sudah ada tetap dipertahankan.
import fs from 'node:fs'
import path from 'node:path'
const root = process.env.MS_DIR || 'node_modules/@material-symbols/svg-400/outlined'
const out = 'src/components/ui/icons-data.ts'
const cur = fs.existsSync(out)
  ? [...fs.readFileSync(out, 'utf8').matchAll(/^\s+"?([a-z0-9_]+)"?: "/gm)].map((m) => m[1])
  : []
const names = [...new Set([...cur, ...process.argv.slice(2)])].sort()
const ALIAS = {
  auto_awesome: 'wand_stars',
  card_giftcard: 'redeem',
  expand_more: 'keyboard_arrow_down',
  expand_less: 'keyboard_arrow_up',
}
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').match(/ d="([^"]+)"/)[1]
const lines = names.map((n) => {
  const base0 = n.replace(/_fill$/, '')
  const base = ALIAS[base0] || base0
  const file = n.endsWith('_fill') ? `${base}-fill.svg` : `${base}.svg`
  return `  ${n}: "${read(file)}",`
})
fs.writeFileSync(
  out,
  `// Dibuat oleh scripts/gen-icons.mjs (Material Symbols Outlined, Apache-2.0)\nexport const ICONS: Record<string, string> = {\n${lines.join('\n')}\n}\n`,
)
console.log(names.length, 'ikon')
