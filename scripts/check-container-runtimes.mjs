import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { runtimeLocation, v86RuntimeLocation } from '../docs/.vitepress/theme/utils/containerRuntime.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const component = read('docs/.vitepress/theme/components/BrowserContainerWorkbench.vue')
const linuxComponent = read('docs/.vitepress/theme/components/BrowserLinuxWorkbench.vue')
const developmentEnv = read('.env.development')

assert(component.includes('VITE_WASM_RUNTIME_BASE') && component.includes('https://wasm.2401.xyz/runtime'))
assert(!component.includes('build-c2w-runtime') && component.includes('runtimeLocation(props.runtimeId, runtimeBase)'))
assert(linuxComponent.includes('VITE_WASM_RUNTIME_BASE') && linuxComponent.includes('https://wasm.2401.xyz/runtime'))
assert(!linuxComponent.includes('runtime/v86/'), 'BrowserLinuxWorkbench must not load local runtime/v86 assets')
assert(v86RuntimeLocation().assetBase === 'https://wasm.2401.xyz/runtime/shell/v86')
assert(developmentEnv.includes('VITE_WASM_RUNTIME_BASE=http://127.0.0.1:24044/runtime'))

for (const id of ['c2w-alpine', 'c2w-shell', 'c2w-powershell']) {
  assert(read(`docs/playground/${id}.md`).includes(`runtimeId="${id}"`))
  assert(runtimeLocation(id).assetBase.startsWith('https://wasm.2401.xyz/runtime/shell/'))
}
for (const id of ['c2w', 'c2w-alpine', 'c2w-shell', 'c2w-powershell']) {
  const legacy = path.join(root, `docs/public/runtime/${id}`)
  if (fs.existsSync(legacy)) assert(!fs.readdirSync(legacy).some(name => name.endsWith('.gz') || ['manifest.json', 'Dockerfile'].includes(name)), 'Legacy heavy assets remain')
}
assert(!fs.existsSync(path.join(root, 'docs/public/runtime/v86')), 'Legacy local v86 assets must not remain in hello-shell')
for (const file of ['.github/workflows/build-c2w-runtime.yml', 'build_local.sh', 'scripts/package-c2w.js']) assert(!fs.existsSync(path.join(root, file)), `Legacy build entry remains: ${file}`)
for (const file of ['worker.js', 'wasi-util.js', 'xterm-pty.js']) assert(fs.existsSync(path.join(root, 'docs/public/runtime/c2w/engine', file)))
const headers = read('docs/public/_headers')
assert(!headers.includes('Content-Encoding: gzip') && !headers.includes('/runtime/v86/*'))
console.log('Hello Shell shared runtime configuration passed: 3 c2w routes + v86 delegated to Hello WASM, no local heavy assets.')
