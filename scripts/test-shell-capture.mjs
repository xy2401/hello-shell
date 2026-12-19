import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { collectOutputs } from './run-docker-demos.js';

const sample = args => 'this batch ' + args.at(-1) + '\n';

test('45 个任务逐个执行，工具会话只使用本批次输出', () => {
  const outputs = collectOutputs(sample);
  const tools = [...outputs].filter(([file]) => path.basename(path.dirname(file)) === 'docker');
  assert.equal(outputs.size, 45 + 12);
  assert.equal(tools.length, 12);
  for (const [file, text] of tools) {
    assert.match(text, /^status: verified$/m);
    if (file.endsWith('session.out.txt')) assert.equal((text.match(/this batch \/demos\//g) || []).length, 3);
    if (file.endsWith('assert.out.txt')) assert.match(text, /PASS taskSnapshots: 9\nRESULT: all assertions passed/);
  }
});

test('拒绝以已有文件补缺失、空白或执行失败的任务', () => {
  assert.throws(() => collectOutputs(sample, 'missing-directory'), /ENOENT/);
  assert.throws(() => collectOutputs(args => args.at(-1).endsWith('08_real_world.py') ? ' ' : sample(args)), /无输出/);
  assert.throws(() => collectOutputs(args => {
    if (args.at(-1).endsWith('06_pipes_files.fish')) throw new Error('command failed');
    return sample(args);
  }), /command failed/);
});

test('清单命令未返回结果时停止生成 verified', () => {
  assert.throws(() => collectOutputs(args => args[0] === 'image' ? '' : sample(args)), /inspect 无输出/);
});
