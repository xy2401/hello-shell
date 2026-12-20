import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkTaskOutput } from './matrix-assertions.js'
import { readShellExample } from './example-config.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const tasks = JSON.parse(fs.readFileSync(new URL('./matrix-tasks.json', import.meta.url), 'utf8'))

const runtimes = [
  { directory: 'bash', extension: 'sh' },
  { directory: 'zsh', extension: 'zsh' },
  { directory: 'fish', extension: 'fish' },
  { directory: 'pwsh', extension: 'ps1' },
  { directory: 'python', extension: 'py' },
  { directory: 'cmd', extension: 'bat' },
  { directory: 'powershell5', extension: 'ps1' },
  { directory: 'powershell7', extension: 'ps1' },
]

const normalize = (value) => value.replace(/\r\n?/g, '\n')

function requireFile(relativePath) {
  const absolutePath = path.join(ROOT, relativePath)
  if (!fs.existsSync(absolutePath)) throw new Error(`Matrix 实验资源不存在：${relativePath}`)
  return fs.readFileSync(absolutePath, 'utf8')
}

function checkMatrixFiles() {
  let variants = 0
  const matchingTasks = []
  for (const task of tasks) {
    const trio = new Set()
    for (const runtime of runtimes) {
      const source = `demos/${runtime.directory}/${task.stem}.${runtime.extension}`
      const snapshot = `${source}.out.txt`
      requireFile(source)
      const text = readShellExample(ROOT, source)?.output ?? requireFile(snapshot)
      checkTaskOutput(task.stem, runtime.directory, runtime.extension, text)
      if (['bash', 'zsh', 'fish'].includes(runtime.directory)) trio.add(normalize(text).trimEnd())
      variants += 1
    }
    if (trio.size === 1) matchingTasks.push(task.stem.slice(0, 2))

    for (const fixture of task.fixtures) {
      requireFile(`demos/shared/fixtures/${fixture}`)
    }
  }

  if (variants !== 72) throw new Error(`Matrix 变体数量错误：expected=72 actual=${variants}`)
  if (matchingTasks.join(',') !== '02,04,05,06,07,08') {
    throw new Error(`Bash、zsh 和 fish 输出相同的任务为 ${matchingTasks.join(',')}，请复核文档中的已知差异`)
  }
  console.log('✅ Matrix sources and output fields verified (9 tasks x 8 runtimes)')
}

function checkTextNormalization() {
  if (normalize('a\r\nb\rc\n') !== 'a\nb\nc\n') throw new Error('CRLF 归一化规则失效')
  const cmdSource = requireFile('demos/cmd/00_env.bat')
  if (normalize(cmdSource).includes('\r')) throw new Error('CMD 源码归一化后仍含 CR')
  console.log('✅ Matrix text normalization complete')
}

function checkPageIntegration() {
  const page = requireFile('docs/matrix/experiments.md')
  const viewerCount = (page.match(/<MatrixExperimentViewer\b/g) || []).length
  if (viewerCount !== 1) throw new Error(`experiments.md 应包含一个 MatrixExperimentViewer，实际为 ${viewerCount}`)

  requireFile('docs/.vitepress/theme/components/MatrixExperimentViewer.vue')
  const catalog = requireFile('docs/.vitepress/theme/data/matrixExperiments.ts')
  if (!catalog.includes('import.meta.glob')) throw new Error('Matrix 数据目录未直接读取 demos 原始资源')
  console.log('✅ Matrix viewer page integration complete')
}

function checkTaskLinks() {
  const taskNumbers = new Set(tasks.map(task => task.stem.slice(0, 2)))
  const files = ['index.md', ...fs.readdirSync(path.join(ROOT, 'docs/matrix'), { recursive: true })
    .filter(file => file.endsWith('.md')).map(file => path.join('matrix', file))]
  const page = normalize(requireFile('docs/matrix/experiments.md'))
  let links = 0
  for (const file of files) {
    const content = requireFile(path.join('docs', file))
    for (const [, link] of content.matchAll(/\]\((\/matrix\/experiments[?#][^)]*)\)/g)) {
      const url = new URL(link, 'https://example.org')
      const number = url.searchParams.get('task')
      if (number !== null && !taskNumbers.has(number)) throw new Error(`${file} 任务编号无效：${link}`)
      if (url.hash && !page.includes(`## ${decodeURIComponent(url.hash.slice(1))}\n`)) {
        throw new Error(`${file} 手册章节不存在：${link}`)
      }
      links += 1
    }
  }
  console.log(`✅ Matrix task and chapter links valid (${links})`)
}

checkMatrixFiles()
checkTextNormalization()
checkPageIntegration()
checkTaskLinks()

