// builder: turns an unknown need into a tool proposal.
// default brain is a deterministic fixture builder (no endpoint, no key,
// loop fully demonstrable). optional: any openai-compatible endpoint oz
// configures locally; its output is validated before entering lifecycle.
export const PERMISSION_TIERS = ['read-only-local', 'network-read', 'local-write', 'external-write'];

export function validateProposal(p) {
  if (!p || !p.manifest || !p.code || !Array.isArray(p.tests) || !p.tests.length) {
    throw new Error('proposal needs manifest, code, and tests');
  }
  const m = p.manifest;
  if (!m.name || !m.description || !Array.isArray(m.triggers) || !m.triggers.length) {
    throw new Error('manifest needs name, description, triggers');
  }
  if (!PERMISSION_TIERS.includes(m.permission)) {
    throw new Error('permission tier not recognized: ' + m.permission);
  }
  if (!/function\s+run\s*\(/.test(p.code)) throw new Error('code must define function run(input, ctx)');
  return p;
}

const CADS_CODE = `function run(input, ctx) {
  const dims = ['craving', 'anxiety', 'depression', 'discontent'];
  const found = {};
  const re = /(craving|anxiety|depression|discontent)\\s+(\\d+(?:\\.\\d+)?)/gi;
  let m;
  while ((m = re.exec(input)) !== null) found[m[1].toLowerCase()] = Number(m[2]);
  const missing = dims.filter(d => !(d in found));
  if (missing.length) return 'need numbers for: ' + missing.join(', ') +
    ' (say e.g. craving 3 anxiety 2 depression 1 discontent 4)';
  const entry = { at: new Date().toISOString(), scores: found };
  const history = ctx.store.get('entries') || [];
  history.push(entry);
  ctx.store.set('entries', history);
  return 'logged cads — craving ' + found.craving + ', anxiety ' + found.anxiety +
    ', depression ' + found.depression + ', discontent ' + found.discontent +
    ' (' + history.length + ' entries in local store; no limb granted yet, nothing sent anywhere)';
}`;

const NOTE_CODE = `function run(input, ctx) {
  const text = input.replace(/^.*?(remember|note)( that)?\\s+/i, '').trim() || input.trim();
  const notes = ctx.store.get('notes') || [];
  notes.push({ at: new Date().toISOString(), text });
  ctx.store.set('notes', notes);
  return 'noted: ' + text + ' (' + notes.length + ' notes kept locally)';
}`;

function genericCode(name, need) {
  return `function run(input, ctx) {
  const count = (ctx.store.get('uses') || 0) + 1;
  ctx.store.set('uses', count);
  return ${JSON.stringify(name)} + ' heard: ' + input + ' (use ' + count +
    '; fixture-built from need: ' + ${JSON.stringify(need)} + ')';
}`;
}

export async function fixtureBuild(need) {
  const n = need.toLowerCase();
  if (/cads|check.?in|battery/.test(n)) {
    return validateProposal({
      manifest: {
        name: 'log-my-cads',
        description: 'log a cads check-in (craving/anxiety/depression/discontent) by voice or text, kept in the tool local store until oz grants a limb to the cads api',
        permission: 'local-write',
        triggers: ['log my cads', 'cads', 'check in'],
        inputSchema: { type: 'string', example: 'log my cads craving 3 anxiety 2 depression 1 discontent 4' },
      },
      code: CADS_CODE,
      tests: [
        { input: 'log my cads craving 3 anxiety 2 depression 1 discontent 4', expectIncludes: 'craving 3' },
        { input: 'log my cads craving 3', expectIncludes: 'need numbers for' },
      ],
      provenance: { builder: 'fixture', need },
    });
  }
  if (/remember|note/.test(n)) {
    return validateProposal({
      manifest: {
        name: 'note-keeper',
        description: 'keep spoken notes in the tool local store',
        permission: 'local-write',
        triggers: ['remember', 'note'],
        inputSchema: { type: 'string', example: 'remember the bus was late' },
      },
      code: NOTE_CODE,
      tests: [{ input: 'remember the bus was late', expectIncludes: 'noted: the bus was late' }],
      provenance: { builder: 'fixture', need },
    });
  }
  const slug = n.replace(/^(i need|please|can you|make|build|a|an|the)\b/g, '')
    .replace(/[^a-z0-9 ]/g, '').trim().split(/\s+/).slice(0, 3).join('-') || 'new-tool';
  return validateProposal({
    manifest: {
      name: slug,
      description: 'fixture-built tool for need: ' + need,
      permission: 'local-write',
      triggers: [need.toLowerCase().replace(/^(i need to|please)\s+/, '')],
      inputSchema: { type: 'string' },
    },
    code: genericCode(slug, need),
    tests: [{ input: need, expectIncludes: 'heard:' }],
    provenance: { builder: 'fixture', need },
  });
}

export async function llmBuild(need, config, fetchFn = fetch) {
  const res = await fetchFn(config.endpoint.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + config.apiKey },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: 'you are taciturn, a brain building one small tool. reply with ONLY json: {"manifest":{"name":"kebab","description":"...","permission":"read-only-local|network-read|local-write|external-write","triggers":["phrase"]},"code":"function run(input, ctx){ return \\"...\\"; }","tests":[{"input":"...","expectIncludes":"..."}]}. code runs sandboxed: no network, no fetch, ctx.store get/set only.' },
        { role: 'user', content: 'need: ' + need },
      ],
    }),
  });
  if (!res.ok) throw new Error('brain endpoint ' + res.status);
  const data = await res.json();
  const text = data.choices[0].message.content.replace(/^```(json)?|```$/gm, '').trim();
  const proposal = JSON.parse(text);
  proposal.provenance = { builder: 'llm:' + config.model, need };
  return validateProposal(proposal);
}
