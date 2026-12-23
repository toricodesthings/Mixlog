import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

const RULES = ['no-and-export', 'no-pass-through-export', 'shortcut-format']

it('fires every plugin rule on the failing fixture', () => {
  const config = join(mkdtempSync(join(tmpdir(), 'oxlint-')), 'oxlintrc.json')
  const rules = Object.fromEntries(RULES.map((r) => [`mixlog/${r}`, 'error']))
  writeFileSync(config, JSON.stringify({ jsPlugins: [resolve('tools/oxlint-mixlog.mjs')], rules }))
  const { stdout } = spawnSync('npx', ['oxlint', '-c', config, 'tests/fixtures/lint-bad.ts'], { encoding: 'utf8' })
  for (const rule of RULES) expect(stdout).toContain(rule)
})
