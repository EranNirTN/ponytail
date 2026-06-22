#!/usr/bin/env node

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { exec, python, tryExec } = require('../benchmarks/subprocess');

const root = path.join(__dirname, '..');

test('benchmark subprocess helper executes argv without shell', () => {
  const out = exec(process.execPath, ['-e', 'process.stdout.write("ok")'], { encoding: 'utf8' });
  assert.equal(out, 'ok');
});

test('benchmark subprocess helper reports failures without throwing', () => {
  const result = tryExec(process.execPath, ['-e', 'process.stderr.write("bad"); process.exit(7)']);
  assert.equal(result.ok, false);
  assert.match(result.stderr, /bad/);
});

test('benchmark subprocess helper resolves a usable Python command', () => {
  assert.equal(tryExec(python(), ['-c', 'import sys']).ok, true);
});

test('benchmark subprocesses avoid shell command strings', () => {
  for (const rel of ['benchmarks/correctness.js', 'benchmarks/robustness-audit.js']) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.doesNotMatch(src, /\bexecSync\s*\(/, `${rel} should use execFileSync with argv`);
  }
});
