import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKernel } from '../src/kernel.js';
import { SIGNATURES } from '../src/signatures.js';

const fixedNow = () => '2026-12-21T20:00:00.000Z';

test('episodic log is append-only and timestamped', () => {
  const k = createKernel({ now: fixedNow });
  k.hear('hello');
  const log = k.state.episodic;
  assert.equal(log.length >= 1, true);
  assert.equal(log[0].at, fixedNow());
  assert.throws(() => { log[0].text = 'edited'; }, TypeError);
});

test('unknown need produces a proposal, not silent competence', async () => {
  const k = createKernel({ now: fixedNow });
  const r = await k.hear('log my cads');
  assert.equal(r.kind, 'proposal');
  assert.equal(k.state.registry.length, 0);
  assert.match(r.proposal.manifest.description, /cads/i);
  assert.ok(r.proposal.manifest.permission);
});

test('log-my-cads is never pre-registered', () => {
  const k = createKernel({ now: fixedNow });
  assert.equal(k.state.registry.find(t => t.name === 'log-my-cads'), undefined);
});

test('full loop: approve scope, diff, tests, approve, callable next turn', async () => {
  const k = createKernel({ now: fixedNow });
  const r = await k.hear('i need to log my cads by voice');
  const built = await k.approveScope(r.proposal.id);
  assert.match(built.diff, /\+.*function run/s);
  assert.equal(built.testResults.every(t => t.pass), true);
  assert.equal(k.state.registry.length, 0, 'not registered before second approval');
  k.approveRegistration(r.proposal.id);
  assert.equal(k.state.registry.length, 1);
  const out = await k.hear('log my cads craving 3 anxiety 2 depression 1 discontent 4');
  assert.equal(out.kind, 'tool-result');
  assert.match(out.text, /craving 3/);
  assert.equal(k.state.audit.length >= 1, true);
  assert.equal(k.state.audit.at(-1).tool, 'log-my-cads');
});

test('rejecting a proposal registers nothing', async () => {
  const k = createKernel({ now: fixedNow });
  const r = await k.hear('log my cads');
  k.reject(r.proposal.id);
  assert.equal(k.state.registry.length, 0);
  assert.equal(k.state.proposals.length, 0);
});

test('registration requires passing tests', async () => {
  const k = createKernel({ now: fixedNow, builder: async () => ({
    manifest: { name: 'bad', description: 'bad', permission: 'read-only-local', triggers: ['bad'] },
    code: 'function run(){ return "x"; }',
    tests: [{ input: '', expectIncludes: 'never-present' }],
  })});
  const r = await k.hear('make a bad thing');
  const built = await k.approveScope(r.proposal.id);
  assert.equal(built.testResults[0].pass, false);
  assert.throws(() => k.approveRegistration(r.proposal.id), /tests/);
});

test('overtone signatures cover the states', () => {
  for (const s of ['listening', 'thinking', 'done', 'error', 'proposal']) {
    assert.ok(SIGNATURES[s], s);
    assert.ok(SIGNATURES[s].partials.length >= 2, s + ' has partials');
    assert.ok(SIGNATURES[s].label, s + ' has text label');
  }
});
