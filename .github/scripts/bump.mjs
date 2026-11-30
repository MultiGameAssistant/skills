#!/usr/bin/env node
/**
 * 改完一个技能后升版本号：把 index.json 里原来的 version 和 changes 挪进 history 的最前面，
 * 写上新的 version 和 changes（requires 不写就保持原样）。
 *
 *   node .github/scripts/bump.mjs <技能名> <patch|minor|major|x.y.z> "这一版改了什么" [--requires ">=2.3.0"] [--unreleased]
 *
 * 原来的版本要已经发布过（有标签 <技能名>@<版本>）才挪进 history。本地没有这个标签时停下来：
 * fork 里的标签旧了就先 `git fetch upstream --tags`；原来的版本是这次 PR 里自己升的、还没发布，
 * 加 --unreleased，直接改掉它，不写进 history。
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const VERSION = /^\d+\.\d+\.\d+$/
const usage = '用法：node .github/scripts/bump.mjs <技能名> <patch|minor|major|x.y.z> "这一版改了什么" [--requires ">=2.3.0"] [--unreleased]'
const stop = message => { console.error(`✗ ${message}`); process.exit(1) }

const args = process.argv.slice(2)
const flag = name => { const i = args.indexOf(name); if (i === -1) return false; args.splice(i, 1); return true }
const option = name => {
  const i = args.indexOf(name)
  if (i === -1) return undefined
  const value = args[i + 1]
  if (value === undefined || value.startsWith('--')) stop(`${name} 后面要写值`)
  args.splice(i, 2)
  return value
}
const unreleased = flag('--unreleased')
const requires = option('--requires')
const [name, level, changes, ...rest] = args
if (name === undefined || level === undefined || changes === undefined || rest.length > 0) stop(usage)
if (changes.trim() === '' || changes.length > 300) stop('changes 写一句话（300 字以内）')

const text = readFileSync('index.json', 'utf8').replace(/^﻿/, '')
const index = JSON.parse(text)
const skill = (index.skills ?? []).find(s => s.name === name)
if (skill === undefined) stop(`index.json 里没有「${name}」（新技能直接在 index.json 里加一项，version 写 1.0.0）`)
const old = skill.version
if (!VERSION.test(old ?? '')) stop(`「${name}」现在的 version（${old ?? '没写'}）不是 主.次.修订，先手动写上`)

const [major, minor, patch] = old.split('.').map(Number)
const next = level === 'major' ? `${major + 1}.0.0`
  : level === 'minor' ? `${major}.${minor + 1}.0`
  : level === 'patch' ? `${major}.${minor}.${patch + 1}`
  : VERSION.test(level) ? level
  : stop(`第二个参数写 patch、minor、major 或者 x.y.z（现在是 ${level}）`)
const compare = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return Math.sign(x[i] - y[i]); return 0 }
if (compare(next, old) <= 0) stop(`新版本 ${next} 要比现在的 ${old} 大`)

let tagged
try {
  execFileSync('git', ['rev-parse', '-q', '--verify', `refs/tags/${name}@${old}`], { stdio: 'ignore' })
  tagged = true
} catch { tagged = false }
if (tagged && unreleased) stop(`${name}@${old} 已经发布过（有标签），不能加 --unreleased`)
if (!tagged && !unreleased) {
  stop([
    `本地没有标签 ${name}@${old}，不知道 ${old} 发布过没有：`,
    `  - 发布过（main 上的版本都发布过）：先 git fetch upstream --tags（upstream 指向 MultiGameAssistant/skills），再跑一遍`,
    `  - 是这次 PR 里自己升的、还没发布：加 --unreleased，直接改掉 ${old}，不写进 history`,
  ].join('\n'))
}

// 按原来的顺序重写这一项：version / changes / requires 换掉，history 放在最后。
const entry = {}
for (const [key, value] of Object.entries(skill)) if (key !== 'history') entry[key] = value
entry.version = next
entry.changes = changes
if (requires !== undefined) entry.requires = requires
const history = [...(skill.history ?? [])]
if (tagged) history.unshift({ version: old, ...(skill.changes === undefined ? {} : { changes: skill.changes }) })
if (history.length > 0) entry.history = history
index.skills[index.skills.indexOf(skill)] = entry

// 和仓库里的写法一样：一个技能一行。
const inline = value => Array.isArray(value) ? `[${value.map(inline).join(', ')}]`
  : value !== null && typeof value === 'object' ? `{ ${Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}: ${inline(v)}`).join(', ')} }`
  : JSON.stringify(value)
const { skills, ...top } = index
const lines = [...Object.entries(top).map(([k, v]) => `  ${JSON.stringify(k)}: ${inline(v)},`), '  "skills": [', skills.map(s => `    ${inline(s)}`).join(',\n'), '  ]']
writeFileSync('index.json', `{\n${lines.join('\n')}\n}\n`)
console.log(`✓ ${name}：${old} → ${next}${tagged ? `（${old} 挪进了 history）` : `（${old} 没发布过，直接改掉）`}`)
