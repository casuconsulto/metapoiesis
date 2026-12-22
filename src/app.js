// taciturn terminal: push-to-talk/text, proposal approval surface,
// registry + episodic + audit panels. state persists in localstorage.
import { createKernel } from './kernel.js';
import { fixtureBuild, llmBuild } from './builder.js';
import { SIGNATURES, playSignature } from './signatures.js';

const LS_KEY = 'metapoiesis.slice1.v1';
const $ = id => document.getElementById(id);
const settings = JSON.parse(localStorage.getItem(LS_KEY + '.settings') || '{}');

function saveSettings() {
  settings.brainMode = $('brain-mode').value;
  settings.endpoint = $('brain-endpoint').value.trim();
  settings.model = $('brain-model').value.trim();
  settings.apiKey = $('brain-key').value;
  settings.speak = $('speak').checked;
  settings.signatures = $('signatures').checked;
  localStorage.setItem(LS_KEY + '.settings', JSON.stringify(settings));
}
function loadSettings() {
  $('brain-mode').value = settings.brainMode || 'fixture';
  $('brain-endpoint').value = settings.endpoint || '';
  $('brain-model').value = settings.model || '';
  $('brain-key').value = settings.apiKey || '';
  $('speak').checked = settings.speak !== false;
  $('signatures').checked = settings.signatures !== false;
}

async function builder(need) {
  saveSettings();
  if (settings.brainMode === 'llm' && settings.endpoint && settings.model) {
    try {
      return await llmBuild(need, settings);
    } catch (e) {
      say('taciturn', '◇ brain endpoint failed (' + e.message + '); fixture brain proposing instead.');
    }
  }
  return fixtureBuild(need);
}

const saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
const kernel = createKernel({ builder, initial: saved || undefined });
function persist() {
  localStorage.setItem(LS_KEY, JSON.stringify(kernel.state));
}

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function setState(name) {
  const sig = SIGNATURES[name];
  $('state-glyph').textContent = sig.glyph;
  $('state-label').textContent = sig.label;
  if ($('signatures').checked) {
    try { playSignature(name, ensureAudio()); } catch {}
  }
}
function speak(text) {
  if (!$('speak').checked || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.02;
  speechSynthesis.speak(u);
}
function say(who, text) {
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.innerHTML = '<span class="who"></span><span class="body"></span>';
  div.querySelector('.who').textContent = who === 'oz' ? 'oz' : 'taciturn';
  div.querySelector('.body').textContent = text;
  $('log').appendChild(div);
  div.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderPanels() {
  $('registry-count').textContent = kernel.state.registry.length;
  $('registry').innerHTML = kernel.state.registry.length
    ? kernel.state.registry.map(t =>
        '<div class="tool"><strong>' + escapeHtml(t.manifest.name) + '</strong> v' +
        t.manifest.version + ' · permission: ' + escapeHtml(t.manifest.permission) +
        '<br>' + escapeHtml(t.manifest.description) +
        '<br>triggers: ' + t.manifest.triggers.map(escapeHtml).join(', ') +
        ' · built by ' + escapeHtml(t.provenance.builder) +
        ' <button data-retire="' + escapeHtml(t.manifest.name) + '">retire</button></div>'
      ).join('')
    : '<p>nothing registered yet. tell taciturn a need.</p>';
  $('episodic').textContent = kernel.state.episodic
    .map(e => e.at + ' [' + e.kind + '] ' + e.text).join('\n') || '(empty)';
  $('audit').textContent = kernel.state.audit
    .map(a => a.at + ' ' + a.tool + ' ok=' + a.ok + ' input=' + a.input).join('\n') || '(no runs yet)';
  document.querySelectorAll('[data-retire]').forEach(b =>
    b.addEventListener('click', () => { kernel.retire(b.dataset.retire); persist(); renderPanels(); }));
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderProposal(proposal, built) {
  const m = proposal.manifest;
  let html = '<div class="proposal-card"><h2>◇ proposal: ' + escapeHtml(m.name) + '</h2>' +
    '<p>' + escapeHtml(m.description) + '</p>' +
    '<p>permission tier: <span class="perm">' + escapeHtml(m.permission) + '</span>' +
    ' · triggers: ' + m.triggers.map(escapeHtml).join(', ') +
    ' · proposed by ' + escapeHtml(proposal.provenance.builder) + '</p>';
  if (!built) {
    html += '<div class="row"><button class="primary" id="approve-scope">approve scope — build it</button>' +
      '<button class="danger" id="reject">reject</button></div>';
  } else {
    html += '<h2>code diff</h2><pre class="diff">' + escapeHtml(built.diff) + '</pre>' +
      '<h2>tests</h2>' + built.testResults.map(t =>
        '<p class="' + (t.pass ? 'test-pass' : 'test-fail') + '">' +
        (t.pass ? '✓ pass' : '✕ fail') + ' — input: ' + escapeHtml(t.input) +
        '<br>output: ' + escapeHtml(t.out) + '</p>').join('') +
      '<div class="row"><button class="primary" id="approve-register"' +
      (built.testResults.every(t => t.pass) ? '' : ' disabled') +
      '>approve — register tool</button>' +
      '<button class="danger" id="reject">reject</button></div>';
  }
  html += '</div>';
  $('proposal').innerHTML = html;
  $('reject').addEventListener('click', () => {
    kernel.reject(proposal.id);
    $('proposal').innerHTML = '';
    say('taciturn', 'rejected. nothing registered.');
    setState('done'); persist(); renderPanels();
  });
  const scopeBtn = $('approve-scope');
  if (scopeBtn) scopeBtn.addEventListener('click', async () => {
    setState('thinking');
    const b = await kernel.approveScope(proposal.id);
    persist(); renderPanels();
    renderProposal(proposal, b);
    setState('proposal');
    say('taciturn', 'built. diff and tests above — approve to register, reject to drop it.');
  });
  const regBtn = $('approve-register');
  if (regBtn) regBtn.addEventListener('click', () => {
    kernel.approveRegistration(proposal.id);
    $('proposal').innerHTML = '';
    const msg = '✓ registered: ' + m.name + '. callable next turn — try it.';
    say('taciturn', msg); speak(msg);
    setState('done'); persist(); renderPanels();
  });
}

async function hear(text) {
  if (!text.trim()) return;
  say('oz', text);
  setState('thinking');
  try {
    const r = await kernel.hear(text);
    persist(); renderPanels();
    if (r.kind === 'proposal') {
      say('taciturn', r.text); speak(r.text);
      renderProposal(r.proposal, null);
      setState('proposal');
    } else {
      say('taciturn', (r.kind === 'error' ? '✕ ' : '✓ ') + r.text);
      speak(r.text);
      setState(r.kind === 'error' ? 'error' : 'done');
    }
  } catch (e) {
    say('taciturn', '✕ ' + e.message);
    setState('error');
  }
}

$('text-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('text-input').value;
  $('text-input').value = '';
  hear(v);
});

// prosthetic speech recognition: given, labeled, demotion planned.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const ptt = $('ptt');
if (!Recognition) {
  ptt.disabled = true;
  ptt.textContent = '◉ push-to-talk unavailable here — text works';
  $('prosthetic-note').textContent += ' (this browser exposes no speech recognition; owed device check on oz iphone.)';
} else {
  let rec = null;
  const start = e => {
    e.preventDefault();
    ensureAudio();
    rec = new Recognition();
    rec.lang = 'en-US'; rec.interimResults = false;
    rec.onresult = ev => hear(ev.results[0][0].transcript);
    rec.onerror = ev => { say('taciturn', '✕ prosthetic ear error: ' + ev.error); setState('error'); };
    rec.onend = () => ptt.classList.remove('recording');
    ptt.classList.add('recording');
    ptt.textContent = '◉ listening… release to send';
    setState('listening');
    rec.start();
  };
  const stop = () => {
    ptt.textContent = '◉ hold to talk';
    if (rec) { try { rec.stop(); } catch {} rec = null; }
  };
  ptt.addEventListener('pointerdown', start);
  ptt.addEventListener('pointerup', stop);
  ptt.addEventListener('pointerleave', stop);
}

$('reset').addEventListener('click', () => {
  localStorage.removeItem(LS_KEY);
  location.reload();
});
for (const id of ['brain-mode','brain-endpoint','brain-model','brain-key','speak','signatures']) {
  $(id).addEventListener('change', saveSettings);
}

loadSettings();
renderPanels();
if (!kernel.state.episodic.length) {
  say('taciturn', 'i am taciturn, in the soma. i have senses, primitives, and no tools yet. tell me a need and i will propose a tool — you approve scope, read the diff, see tests, then approve registration.');
} else {
  say('taciturn', 'back. registry holds ' + kernel.state.registry.length +
    ' tool(s); episodic log has ' + kernel.state.episodic.length + ' entries. ask "what can you do".');
}
setState('listening');
