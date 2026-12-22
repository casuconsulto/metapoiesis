// kernel: fixed and small. conversation turn, episodic log, registry,
// proposal lifecycle, permissions, audit. the brain builds tools;
// it cannot modify the kernel or its own permissions.
import { fixtureBuild, validateProposal } from './builder.js';
import { runTool } from './sandbox.js';

let seq = 0;

export function createKernel({ now = () => new Date().toISOString(), builder = fixtureBuild, initial } = {}) {
  const state = initial || { episodic: [], registry: [], proposals: [], audit: [], stores: {} };
  // episodic entries are frozen: append-only means never edited
  state.episodic = state.episodic.map(e => Object.freeze(e));

  function log(kind, text, extra = {}) {
    const entry = Object.freeze({ id: ++seq, at: now(), kind, text, ...extra });
    state.episodic.push(entry);
    return entry;
  }

  function matchTool(text) {
    const t = text.toLowerCase();
    return state.registry.find(tool =>
      tool.manifest.triggers.some(tr => t.includes(tr.toLowerCase())));
  }

  function storeFor(tool) {
    state.stores[tool.manifest.name] ||= {};
    const data = state.stores[tool.manifest.name];
    const writable = tool.manifest.permission !== 'read-only-local';
    return {
      get: k => data[k],
      set: (k, v) => { if (!writable) throw new Error('read-only tool cannot write store'); data[k] = v; },
      snapshot: () => JSON.parse(JSON.stringify(data)),
    };
  }

  async function hear(text) {
    log('heard', text);
    const tool = matchTool(text);
    if (tool) {
      const store = storeFor(tool);
      try {
        const out = await runTool(tool.code, text,
          { store, storeSnapshot: store.snapshot() });
        state.audit.push({ at: now(), tool: tool.manifest.name, input: text, ok: true });
        log('tool-result', out, { tool: tool.manifest.name });
        return { kind: 'tool-result', tool: tool.manifest.name, text: out };
      } catch (e) {
        state.audit.push({ at: now(), tool: tool.manifest.name, input: text, ok: false, error: e.message });
        log('error', e.message, { tool: tool.manifest.name });
        return { kind: 'error', text: tool.manifest.name + ' failed: ' + e.message };
      }
    }
    if (/^(what can you do|registry|tools)\??$/i.test(text.trim())) {
      const names = state.registry.map(t => t.manifest.name);
      const out = names.length ? 'i can: ' + names.join(', ')
        : 'nothing yet. tell me a need and i will propose a tool.';
      log('said', out);
      return { kind: 'said', text: out };
    }
    // unknown need -> proposal. never silent competence.
    const built = validateProposal(await builder(text));
    const proposal = {
      id: 'p' + (++seq), need: text, stage: 'proposed',
      manifest: built.manifest, code: built.code, tests: built.tests,
      provenance: built.provenance || { builder: 'unknown', need: text },
    };
    state.proposals.push(proposal);
    log('proposal', proposal.manifest.name + ': ' + proposal.manifest.description,
      { proposal: proposal.id });
    return { kind: 'proposal', proposal: publicProposal(proposal),
      text: 'i cannot do that yet. proposal: ' + proposal.manifest.name + ' — ' +
        proposal.manifest.description + ' (permission: ' + proposal.manifest.permission + '). approve scope?' };
  }

  function publicProposal(p) {
    return { id: p.id, need: p.need, stage: p.stage, manifest: p.manifest,
      provenance: p.provenance };
  }

  function findProposal(id) {
    const p = state.proposals.find(x => x.id === id);
    if (!p) throw new Error('no such proposal: ' + id);
    return p;
  }

  async function approveScope(id) {
    const p = findProposal(id);
    if (p.stage !== 'proposed') throw new Error('proposal not awaiting scope approval');
    p.stage = 'built';
    p.diff = p.code.split('\n').map(l => '+ ' + l).join('\n');
    p.testResults = [];
    for (const t of p.tests) {
      const data = {};
      try {
        const out = await runTool(p.code, t.input, {
          store: { get: k => data[k], set: (k, v) => { data[k] = v; } },
          storeSnapshot: {},
        });
        p.testResults.push({ input: t.input, expectIncludes: t.expectIncludes,
          out, pass: out.includes(t.expectIncludes) });
      } catch (e) {
        p.testResults.push({ input: t.input, expectIncludes: t.expectIncludes,
          out: 'error: ' + e.message, pass: false });
      }
    }
    log('built', p.manifest.name + ' built, tests ' +
      p.testResults.filter(t => t.pass).length + '/' + p.testResults.length,
      { proposal: p.id });
    return { proposal: publicProposal(p), diff: p.diff, testResults: p.testResults };
  }

  function approveRegistration(id) {
    const p = findProposal(id);
    if (p.stage !== 'built') throw new Error('proposal not built yet');
    if (!p.testResults.every(t => t.pass)) {
      throw new Error('tests failing; registration refused');
    }
    const tool = { manifest: { ...p.manifest, version: 1 }, code: p.code,
      tests: p.tests, provenance: p.provenance, registeredAt: now() };
    state.registry = state.registry.filter(t => t.manifest.name !== p.manifest.name);
    state.registry.push(tool);
    state.proposals = state.proposals.filter(x => x.id !== id);
    log('registered', p.manifest.name + ' registered; callable next turn');
    return tool;
  }

  function reject(id) {
    const p = findProposal(id);
    state.proposals = state.proposals.filter(x => x.id !== id);
    log('rejected', p.manifest.name + ' rejected; nothing registered');
  }

  function retire(name) {
    state.registry = state.registry.filter(t => t.manifest.name !== name);
    log('retired', name + ' retired');
  }

  return { state, hear, approveScope, approveRegistration, reject, retire, log };
}
