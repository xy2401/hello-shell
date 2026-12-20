import assert from 'node:assert/strict'
import fs from 'node:fs'
import { checkTaskOutput } from './matrix-assertions.js'
import { readExample } from './shared-capture/examples/record.mjs'

const matrix = JSON.parse(fs.readFileSync(new URL('./matrix-tasks.json', import.meta.url), 'utf8'))
const runtimes = [
  ['bash', 'sh', 'BASH_IMAGE', '5.2', /GNU bash, version 5\.2\b/, ['bash']],
  ['zsh', 'zsh', 'ZSH_IMAGE', '5', /^zsh 5\./, ['zsh', '-f']],
  ['fish', 'fish', 'FISH_IMAGE', '4', /^fish, version 4\./, ['fish', '--no-config']],
  ['pwsh', 'ps1', 'POWERSHELL_IMAGE', '7.5', /^PowerShell 7\.5\b/, ['pwsh', '-NoProfile', '-File']],
  ['python', 'py', 'PYTHON_IMAGE', '3.12', /^Python 3\.12\b/, ['python']],
]

export const shellExamples = new Map(runtimes.flatMap(([language, ext, imageKey, version, pattern, command]) =>
  matrix.map(({ stem, fixtures }) => {
    const name = stem + '.' + ext
    const sourceFile = 'demos/' + language + '/' + name
    return [sourceFile, {
      repository: 'hello-shell', sourceFile, language, version, imageKey,
      versionArgv: [command[0], '--version'], argv: [...command, '/src/' + name],
      extraFiles: fixtures.map(file => ({ file: 'demos/shared/fixtures/' + file, mount: 'fixtures/' + file })),
      assertion: 'matrix-' + stem,
      assertVersion: text => assert.match(text, pattern),
      assertOutput: text => checkTaskOutput(stem, language, ext, text),
    }]
  })))

export function readShellExample(root, sourceFile) {
  const task = shellExamples.get(sourceFile)
  return task ? readExample(root, task) : null
}
