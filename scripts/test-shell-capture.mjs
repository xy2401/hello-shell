import test from 'node:test';
import assert from 'node:assert/strict';
import { shellExamples } from './example-config.js';
import { makeRecord, verifyRecord, sources } from './shared-capture/examples/record.mjs';
import { fileURLToPath } from 'node:url';
import { checkTaskOutput } from './matrix-assertions.js';

test('矩阵按运行体核对字段，拦截篡改、缺失和重复值', () => {
  const sample = 'globList=app.log,config.csv,readme.txt\nlogFiles=1\nrequestLines=2\nstatusCounts=paid:3,pending:1,refunded:1\n';
  const check = text => checkTaskOutput('06_pipes_files', 'bash', 'sh', text);
  check(sample);
  assert.throws(() => check(sample.replace('requestLines=2', 'requestLines=4')), /requestLines/);
  assert.throws(() => check(sample.replace('logFiles=1', '')), /logFiles/);
  assert.throws(() => check(sample + 'logFiles=2\n'), /重复字段/);
  assert.throws(() => checkTaskOutput('06_pipes_files', 'cmd', 'bat', sample), /requestLines/);
  const cmd = 'D:\\work>rem 06_pipes_files\r\n' + sample.replace('requestLines=2', 'requestLines=4').replaceAll('\n', '\r\n');
  checkTaskOutput('06_pipes_files', 'cmd', 'bat', cmd);
});


for (const runtime of ['zsh', 'fish']) test(runtime + ' 保留 ls 实现及对应的实际失败码', () => {
  const check = (provider, code) => checkTaskOutput('01_hello_io', runtime, runtime,
    'stdout: hello from ' + runtime + '\nlsProvider=' + provider + '\nchildExitCode=' + code + '\nscriptExitCode=0\n');
  check('GNU', 2);
  check('BusyBox', 1);
  assert.throws(() => check('GNU', 1), /childExitCode/);
  assert.throws(() => check('BusyBox', 2), /childExitCode/);
  assert.throws(() => check('unknown', 1), /lsProvider/);
});

test('5 个容器运行体 × 9 个任务只挂载本任务来源和输入', () => {
  assert.equal(shellExamples.size, 45);
  for (const item of shellExamples.values()) {
    assert.equal(item.argv.at(-1).split('/').at(-1), item.sourceFile.split('/').at(-1));
    assert(!item.argv.join(' ').includes('docker'));
    assert.equal(item.extraFiles.length, /\/(04|06)_/.test(item.sourceFile) ? 4 : item.sourceFile.includes('/08_') ? 3 : 0);
  }
});

test('对来源、版本、输入数据及脚本输出逐一核对', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const item = shellExamples.get('demos/bash/04_control_flow.sh');
  const inputs = sources(root, item);
  assert.equal(inputs.length, 5);
  const imageId = 'sha256:' + 'a'.repeat(64);
  const step = stdout => ({ stdout, stderr: '', exitCode: 0, timeMs: 5 });
  const result = {
    origin: {
      engine: { name: 'podman', rootless: true, version: '5.7.0' }, execution: 'local-wsl',
      sourceRepository: 'https://github.com/xy2401/hello-shell', sourceSha: '1'.repeat(40), sourceDirty: false,
      toolSha: '2'.repeat(40), toolDirty: false, workflowUrl: null,
    },
    imageRef: imageId, imageId, capturedAt: '2026-12-20T00:00:00.000Z',
    versionResult: step('GNU bash, version 5.2.0'),
    programResult: step('sum123=6\npaidCount=3\nloopFiles=3\n'),
  };
  const record = makeRecord(item, inputs, result);
  assert.equal(verifyRecord(root, item, record).output, result.programResult.stdout);
  assert.throws(() => makeRecord(item, inputs, { ...result, programResult: step('ok') }), /sum123/);
  assert.throws(() => makeRecord(item, inputs, { ...result, versionResult: step('fish, version 4.0.2') }));
  inputs[1].sha256 = 'b'.repeat(64);
  assert.throws(() => verifyRecord(root, item, makeRecord(item, inputs, result)), /changed/);
});
