import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { shellExamples } from './example-config.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const tools = process.env.HELLO_DOCKER_HOME ?? path.resolve(root, '../hello-docker')
const { collectTools } = await import(pathToFileURL(path.resolve(tools, 'scripts/examples/tools.mjs')))
const commands = {
  bash: ['bash', '-lc', 'set -o pipefail; compgen -b | sort'],
  zsh: ['zsh', '-fc', 'set -o pipefail; print -l ${(k)builtins} | sort'],
  fish: ['fish', '-c', 'builtin --names | sort; exit $pipestatus[1]'],
  pwsh: ['pwsh', '-NoProfile', '-Command', "$ErrorActionPreference='Stop'; Get-Command -CommandType Cmdlet,Function | Sort-Object Name | ForEach-Object Name"],
}
const entries = Object.entries(commands).map(([language, builtins]) => {
  const tasks = [...shellExamples.values()].filter(task => task.language === language)
  return {
    repository: 'hello-shell', id: language === 'pwsh' ? 'powershell' : language, keys: [tasks[0].imageKey],
    builtins, examples: tasks.map(task => [task, 0]),
  }
})
await collectTools(root, entries, process.argv.slice(2))
