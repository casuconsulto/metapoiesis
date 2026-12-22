import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runTool } from '../src/sandbox.js';
import { fixtureBuild, llmBuild, validateProposal } from '../src/builder.js';

test('sandbox runs tool code with input and scoped store', async () => {
  const store = {};
  const out = await runTool(
    'function run(input, ctx){ ctx.store.set("last", input); return "got " + input; }',
    'hi', { store: { get: k => store[k], set: (k, v) => { store[k] = v; } } });
  assert.equal(out, 'got hi');
  assert.equal(store.last, 'hi');
});

test('sandbox denies network, process, require', async () => {
  for (const code of [
    'function run(){ return typeof fetch; }',
    'function run(){ return typeof process; }',
    'function run(){ return typeof require; }',
  ]) {
    assert.equal(await runTool(code, ''), 'undefined', code);
  }
});

test('sandbox enforces timeout', async () => {
  await assert.rejects(runTool('function run(){ while(true){} }', '', {}, 100), /timed out/);
});

test('fixture brain builds log-my-cads deterministically, no endpoint', async () => {
  const p = await fixtureBuild('log my cads please');
  assert.equal(p.manifest.name, 'log-my-cads');
  assert.equal(p.manifest.permission, 'local-write');
  assert.ok(p.tests.length >= 2);
});

test('llm brain proposal is validated before lifecycle', async () => {
  const fakeFetch = async () => ({ ok: true, json: async () => ({
    choices: [{ message: { content: JSON.stringify({
      manifest: { name: 'word-count', description: 'count words', permission: 'read-only-local', triggers: ['count words'] },
      code: 'function run(input){ return String(input.trim().split(/\\s+/).filter(Boolean).length); }',
      tests: [{ input: 'a b c', expectIncludes: '3' }],
    }) } }],
  }) });
  const p = await llmBuild('count my words', { endpoint: 'https://example.invalid/v1', model: 'm', apiKey: 'k' }, fakeFetch);
  assert.equal(p.manifest.name, 'word-count');
  assert.throws(() => validateProposal({ manifest: { name: 'x' } }), /manifest|code|tests/);
  assert.throws(() => validateProposal({
    manifest: { name: 'x', description: 'd', permission: 'root', triggers: ['x'] },
    code: 'function run(){}', tests: [{ input: '', expectIncludes: '' }],
  }), /permission/);
});
