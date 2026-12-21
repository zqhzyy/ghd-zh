// GitHub Desktop 简体中文汉化补丁工具
// 用法：
//   node patch.mjs apply   [--dir <安装目录>]   应用汉化（默认）
//   node patch.mjs restore [--dir <安装目录>]   还原英文
//   node patch.mjs status  [--dir <安装目录>]   查看当前状态
//   node patch.mjs apply   --dry-run            只统计匹配数，不写文件
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs'
import { join, basename } from 'node:path'
import { execFileSync } from 'node:child_process'
import { dictionary, templates, denyList } from '../dict/zh-CN.mjs'

const APP_ROOT_DEFAULT = process.env.LOCALAPPDATA
  ? join(process.env.LOCALAPPDATA, 'GitHubDesktop')
  : null

const PATCH_FILES = ['main.js', 'renderer.js']
const BACKUP_DIR = '.ghd-zh-backup'

function parseArgs(argv) {
  const args = { command: 'apply', dir: null, dryRun: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dir' || a === '-d') args.dir = argv[++i]
    else if (a === '--dry-run') args.dryRun = true
    else if (['apply', 'restore', 'status'].includes(a)) args.command = a
  }
  return args
}

function findAppDir(override) {
  if (override) {
    if (existsSync(join(override, 'resources', 'app', 'renderer.js'))) return override
    throw new Error(`目录无效（找不到 resources/app/renderer.js）：${override}`)
  }
  if (!APP_ROOT_DEFAULT || !existsSync(APP_ROOT_DEFAULT)) {
    throw new Error('未找到 GitHub Desktop 安装目录，请用 --dir 指定')
  }
  // 匹配 app-3.6.11 或 app-3.6.11-beta1 等版本目录
  const dirs = readdirSync(APP_ROOT_DEFAULT).filter((d) => /^app-3\.6\.11/i.test(d))
  if (dirs.length === 0) {
    throw new Error(`未找到 app-3.6.11 版本目录（现有目录：${readdirSync(APP_ROOT_DEFAULT).join(', ')}）`)
  }
  // 优先选择非 beta 的稳定版目录
  dirs.sort((a, b) => {
    const beta = (x) => (/beta/i.test(x) ? 1 : 0)
    return beta(a) - beta(b) || a.localeCompare(b)
  })
  return join(APP_ROOT_DEFAULT, dirs[0])
}

function quoteDouble(s) {
  return JSON.stringify(s)
}
function quoteSingle(s) {
  return "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + "'"
}
function quoteBacktick(s) {
  return '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`'
}

// 在源码中统计并替换某个键（三种引号形式）
function applyKey(src, en, zh) {
  const forms = [quoteDouble(en), quoteSingle(en), quoteBacktick(en)]
  const to = quoteDouble(zh)
  let hits = 0
  for (const f of forms) {
    if (f === to) continue
    let idx = src.indexOf(f)
    while (idx !== -1) {
      src = src.slice(0, idx) + to + src.slice(idx + f.length)
      hits++
      idx = src.indexOf(f, idx + to.length)
    }
  }
  return { src, hits }
}

function applyTemplates(src) {
  const report = []
  for (const [reSource, fn] of templates) {
    const re = new RegExp(reSource, 'g')
    let hits = 0
    src = src.replace(re, (...args) => {
      hits++
      return fn(...args)
    })
    if (hits > 0) report.push({ from: reSource, hits })
  }
  return { src, report }
}

function applyPatch(filePath, dryRun) {
  let src = readFileSync(filePath, 'utf8')
  const report = { file: basename(filePath), total: 0, matched: [], unmatched: [] }

  for (const [en, zh] of Object.entries(dictionary)) {
    if (denyList.has(en)) continue
    const { src: next, hits } = applyKey(src, en, zh)
    if (hits > 0) {
      report.matched.push({ en, zh, hits })
      report.total += hits
    } else {
      report.unmatched.push(en)
    }
    src = next
  }

  const templateReport = []
  const { src: afterTpl, report: tpl } = applyTemplates(src)
  src = afterTpl
  templateReport.push(...tpl)

  if (!dryRun) {
    writeFileSync(filePath, src, 'utf8')
  }
  return { report, templateReport }
}

function backupDirOf(appDir) {
  return join(appDir, 'resources', 'app', BACKUP_DIR)
}

function doBackup(appDir) {
  const res = join(appDir, 'resources', 'app')
  const bk = backupDirOf(appDir)
  if (!existsSync(bk)) mkdirSync(bk, { recursive: true })
  for (const f of PATCH_FILES) {
    const src = join(res, f)
    const dst = join(bk, f)
    if (existsSync(dst)) {
      throw new Error(`备份已存在（${dst}），请先 restore 或删除备份目录后重试`)
    }
    copyFileSync(src, dst)
  }
  const pkg = JSON.parse(readFileSync(join(res, 'package.json'), 'utf8'))
  writeFileSync(join(bk, 'manifest.json'), JSON.stringify({
    version: pkg.version,
    patchedAt: new Date().toISOString(),
    files: PATCH_FILES,
    dictionaryEntries: Object.keys(dictionary).filter((k) => !denyList.has(k)).length,
    templates: templates.length,
  }, null, 2))
  return bk
}

function verifySyntax(appDir) {
  const res = join(appDir, 'resources', 'app')
  for (const f of PATCH_FILES) {
    try {
      execFileSync(process.execPath, ['--check', join(res, f)], { stdio: 'pipe' })
    } catch (e) {
      throw new Error(`语法校验失败 ${f}：${(e.stderr || e.message || '').toString().slice(0, 500)}`)
    }
  }
}

function cmdApply(appDir, dryRun) {
  const res = join(appDir, 'resources', 'app')
  console.log(`安装目录：${appDir}`)
  console.log(`模式：${dryRun ? '统计（不写文件）' : '应用汉化'}\n`)

  let overall = { matched: 0, unmatched: 0, templateHits: 0 }
  const fileReports = []
  for (const f of PATCH_FILES) {
    const { report, templateReport } = applyPatch(join(res, f), dryRun)
    fileReports.push({ report, templateReport })
    overall.matched += report.matched.length
    overall.unmatched += report.unmatched.length
    overall.templateHits += templateReport.reduce((a, t) => a + t.hits, 0)
    console.log(`[${f}] 命中词条 ${report.matched.length} 个，替换 ${report.total} 处；未命中 ${report.unmatched.length} 个；模板替换 ${templateReport.reduce((a, t) => a + t.hits, 0)} 处`)
  }

  if (!dryRun) {
    verifySyntax(appDir)
    console.log('\n语法校验通过。')
  }

  console.log(`\n总计：命中 ${overall.matched} 词条，未命中 ${overall.unmatched} 词条。`)
  if (overall.unmatched > 0) {
    console.log('未命中词条（可能因版本差异，已跳过，不影响使用）：')
    for (const f of fileReports) {
      const u = f.report.unmatched
      if (u.length) console.log(`  - ${f.report.file}: ${u.join(' | ')}`)
    }
  }
}

function cmdRestore(appDir) {
  const res = join(appDir, 'resources', 'app')
  const bk = backupDirOf(appDir)
  if (!existsSync(bk)) {
    console.log('未找到汉化备份，无需还原。')
    return
  }
  for (const f of PATCH_FILES) {
    const bak = join(bk, f)
    if (existsSync(bak)) copyFileSync(bak, join(res, f))
  }
  console.log('已还原英文原版。')
  console.log('提示：备份目录保留在 .ghd-zh-backup，可再次 apply 恢复汉化；如需彻底清除可手动删除该目录。')
}

function cmdStatus(appDir) {
  const res = join(appDir, 'resources', 'app')
  const bk = backupDirOf(appDir)
  const manifest = join(bk, 'manifest.json')
  if (existsSync(manifest)) {
    const m = JSON.parse(readFileSync(manifest, 'utf8'))
    console.log('状态：已安装汉化补丁')
    console.log(`  原始版本：${m.version}`)
    console.log(`  安装时间：${m.patchedAt}`)
    console.log(`  词条数量：${m.dictionaryEntries}`)
    return
  }
  // 通过检测是否仍包含英文 UI 判断
  const rj = readFileSync(join(res, 'renderer.js'), 'utf8')
  if (rj.includes('"File"') || rj.includes('"Welcome to GitHub Desktop"')) {
    console.log('状态：未安装汉化补丁（英文原版）')
  } else {
    console.log('状态：疑似已汉化（未找到备份目录）')
  }
}

const args = parseArgs(process.argv.slice(2))
let appDir
try {
  appDir = findAppDir(args.dir)
} catch (e) {
  console.error('错误：' + e.message)
  process.exit(1)
}

switch (args.command) {
  case 'apply': {
    if (!args.dryRun) {
      try {
        doBackup(appDir)
      } catch (e) {
        console.error('错误：' + e.message)
        process.exit(1)
      }
    }
    cmdApply(appDir, args.dryRun)
    break
  }
  case 'restore':
    cmdRestore(appDir)
    break
  case 'status':
    cmdStatus(appDir)
    break
  default:
    console.error('未知命令：' + args.command)
    process.exit(1)
}
