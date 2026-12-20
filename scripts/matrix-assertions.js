import assert from 'node:assert/strict'

// 只对照任务字段。保留原始的命令回显、问候语以及标准错误行。
export function checkTaskOutput(stem, runtime, extension, text) {
  const source = `demos/${runtime}/${stem}.${extension}.out.txt`
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const fields = new Map()
  for (const line of lines) {
    const match = /^([a-zA-Z]\w*)=(.*)$/.exec(line)
    if (!match) continue
    assert.ok(!fields.has(match[1]), `${source}: 重复字段 ${match[1]}`)
    fields.set(match[1], match[2])
  }
  const windows = ['cmd', 'powershell5', 'powershell7'].includes(runtime)
  const reportsLs = ['zsh', 'fish'].includes(runtime)
  const expected = {
    '00_env': { version: /\d/, shell: runtime, platform: windows ? 'windows' : 'linux' },
    '01_hello_io': {
      ...(reportsLs ? { lsProvider: /^(GNU|BusyBox)$/ } : {}),
      childExitCode: ['pwsh', 'python'].includes(runtime) || (reportsLs && fields.get('lsProvider') === 'GNU') ? '2' : '1',
      scriptExitCode: '0',
    },
    '02_variables_quoting': { value: 'hello world', wordCount: '3', interpolated: 'value-is-42', starLiteral: 'a*b*c' },
    '03_args_parsing': {
      invocation: runtime === 'cmd' ? '3' : `${stem}.${extension}`,
      argCount: '5', firstArg: 'alice', secondArg: 'bob smith', verboseFlag: 'true', nValue: '3',
    },
    '04_control_flow': { sum123: '6', paidCount: '3', loopFiles: '3' },
    '05_functions_scope': { functionResult: '42', exitCodeReturn: '7', afterCall: 'outer' },
    '06_pipes_files': {
      globList: 'app.log,config.csv,readme.txt', logFiles: '1',
      // CMD 二次计数包含了 find 产生的空行和标题。
      requestLines: runtime === 'cmd' ? '4' : '2',
      statusCounts: 'paid:3,pending:1,refunded:1',
    },
    '07_errors': { caughtError: 'true', afterFailure: 'continued', setEExitCode: '1', scriptExitCode: '0' },
    '08_real_world': { prepared: '3', renamed: '1', unchanged: '2', verify: 'ok', report: 'prepared=3,renamed=1,unchanged=2' },
  }[stem]
  assert.ok(expected, `${source}: 缺少任务断言`)
  for (const [key, value] of Object.entries(expected)) {
    const actual = fields.get(key)
    const message = `${source}: ${key} 应为 ${value}，实际为 ${actual ?? '缺失'}`
    if (value instanceof RegExp) assert.match(actual ?? '', value, message)
    else assert.equal(actual, value, message)
  }
  if (stem === '01_hello_io') {
    assert.ok(lines.some(line => line === `stdout: hello from ${runtime}` || line === `hello from ${runtime}`),
      `${source}: 问候语与运行体不符`)
  }
}
