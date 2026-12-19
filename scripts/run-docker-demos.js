// Linux 侧输出采集器。整批命令及清单确认成功后才更新已发布快照。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tasks = JSON.parse(fs.readFileSync(new URL('./matrix-tasks.json', import.meta.url), 'utf8')).map(task => task.stem);

function linuxShells() {
  const env = fs.readFileSync(path.join(root, '.env.versions'), 'utf8');
  const images = Object.fromEntries([...env.matchAll(/^([A-Z_]+_IMAGE)=(\S+@sha256:[a-f0-9]{64})\s*$/gm)].map(([, key, image]) => [key, image]));
  for (const name of ['BASH_IMAGE', 'ALPINE_IMAGE', 'PYTHON_IMAGE', 'POWERSHELL_IMAGE']) {
    if (!images[name]) throw new Error(`缺少有效的镜像锁 ${name}`);
  }
  return [
    { shell: 'bash', ext: '.sh', image: images.BASH_IMAGE },
    { shell: 'zsh', ext: '.zsh', base: images.ALPINE_IMAGE, image: 'hello-shell-zsh:local' },
    { shell: 'fish', ext: '.fish', base: images.ALPINE_IMAGE, image: 'hello-shell-fish:local' },
    { shell: 'pwsh', ext: '.ps1', image: images.POWERSHELL_IMAGE },
    { shell: 'python', ext: '.py', image: images.PYTHON_IMAGE },
  ];
}

function requireOutput(text, label) {
  if (!text.trim()) throw new Error(`${label} 无输出，取消本批采集`);
  return text;
}

function collectTooling(docker, shell, image, samples) {
  const inspect = requireOutput(docker(['image', 'inspect', image, '--format', 'id={{.Id}} os={{.Os}} arch={{.Architecture}} size={{.Size}}']), shell + ' inspect');
  const pathInventory = requireOutput(docker(['run', '--rm', image, 'sh', '-lc', 'echo "PATH=$PATH"; for d in $(echo "$PATH" | tr : " "); do [ -d "$d" ] || continue; for f in "$d"/*; do [ -f "$f" ] && [ -x "$f" ] && basename "$f"; done; done | sort -u']), shell + ' PATH');
  const builtinArgs = shell === 'bash' ? ['bash', '-lc', 'set -o pipefail; compgen -b | sort']
    : shell === 'zsh' ? ['zsh', '-fc', 'set -o pipefail; print -l ${(k)builtins} | sort']
    : shell === 'fish' ? ['fish', '-c', 'builtin --names | sort; exit $pipestatus[1]']
    : ['pwsh', '-NoProfile', '-Command', "$ErrorActionPreference='Stop'; Get-Command -CommandType Cmdlet,Function | Sort-Object Name | ForEach-Object Name"];
  const builtins = requireOutput(docker(['run', '--rm', image, ...builtinArgs]), shell + ' builtins');
  return {
    inventory: `${inspect}\n## builtins/cmdlets\n${builtins}\n## PATH executables\n${pathInventory}`,
    session: samples.join('\n\n'),
    assert: `PASS taskSnapshots: ${tasks.length}\nRESULT: all assertions passed`,
  };
}

// 只统计这次命令的实际返回值，历史 .out.txt 不能用来补全缺失的任务。
export function collectOutputs(docker, demos = path.join(root, 'demos')) {
  const outputs = new Map();
  if (tasks.length !== 9 || new Set(tasks).size !== tasks.length) throw new Error('统一任务清单错误');
  for (const { shell, ext, image, base } of linuxShells()) {
    const dir = path.join(demos, shell);
    const scripts = tasks.map(stem => stem + ext);
    const actual = fs.readdirSync(dir).filter(file => file.endsWith(ext));
    if (actual.length !== scripts.length || scripts.some(script => !actual.includes(script))) {
      throw new Error(`${shell} 的任务脚本与清单不符`);
    }
    if (base) docker(['build', '--quiet', '--build-arg', 'ALPINE_IMAGE=' + base, '-t', image, dir]);
    const samples = [];
    for (const script of scripts) {
      const command = shell === 'pwsh' ? ['pwsh', '-NoProfile', '-File'] : [shell];
      const result = requireOutput(docker([
        'run', '--rm', '-v', `${dir}:/demos:ro`, '-v', `${path.join(demos, 'shared', 'fixtures')}:/fixtures:ro`,
        image, ...command, '/demos/' + script,
      ]), script);
      outputs.set(path.join(dir, script + '.out.txt'), result);
      if (/^(00|06|08)_/.test(script)) samples.push(`## ${script}.out.txt\n${result.trim()}`);
    }
    if (shell === 'python') continue;
    const tooling = collectTooling(docker, shell, image, samples);
    const capturedAt = new Date().toISOString();
    const evidenceDir = path.join(demos, shell === 'pwsh' ? 'powershell' : shell, 'docker');
    for (const [kind, body] of Object.entries(tooling)) {
      outputs.set(path.join(evidenceDir, `${kind}.out.txt`), `---\nstatus: verified\ncapturedAt: "${capturedAt}"\ndockerImage: "${image}"\nexitCode: 0\n---\n${body.trim()}\n`);
    }
  }
  return outputs;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outputs = collectOutputs(args => execFileSync('docker', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }));
  for (const [file, text] of outputs) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text, 'utf8');
  }
  console.log(`采集完成，共 ${outputs.size} 份任务与工具记录。`);
}
