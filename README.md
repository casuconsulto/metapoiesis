# metapoiesis

a system that builds itself from scratch using solely an audio channel: a
conceptual body (the **soma**) housing a brain (**taciturn**), given input
modalities and primitives and nothing else, building the tools it needs to
make sense of what they bring in — reactive, eventually, to the ambient
environment. the shared secret language that accretes between user and brain
is the **argot**, an emergent property, implied rather than headlined. the
sound-design vocabulary is **overtone**: sonic signatures built from a
harmonic series, an overlay translated into audio.

formerly the descriptive slug "audio-hud"; names locked 2026-12-13.
spec v0 (the contract) is in [SPEC.md](SPEC.md), including the staged
hardware ladder and checked 2026-12-12 pricing per stage.

## stage 0 slice 1 (built 2026-12-21)

the smallest thing proving the claim — not voice chat alone, the
tool-building loop, as an iphone web app (mobile-first, sensible desktop):

- push-to-talk + text terminal; browser speech recognition/synthesis are
  a **prosthetic**: given, labeled in the ui, scheduled for demotion as
  taciturn builds its own recognizers. text always works.
- unknown need → tool proposal (what it does, permission tier) → oz
  approves scope → tool code shown as a diff → its tests run sandboxed →
  oz approves → registered → callable next turn by voice/text.
- first tool candidate `log-my-cads` arrives through the loop only; it is
  never pre-registered, and it writes to its local store only — no limb to
  the cads api has been granted yet, nothing is sent anywhere.
- episodic log (append-only), tool registry, audit log of runs, all
  persisted in localstorage; overtone signatures for state, always paired
  with a glyph + text label (never color/sound alone).
- generated tool code runs in a web worker sandbox: no network, no
  fetch/xhr/websocket, timeout enforced, store scoped per tool.
- brain: deterministic fixture builder by default (loop fully works with
  no endpoint and no key). optionally, oz can configure any
  openai-compatible endpoint in settings; endpoint/model/key live in
  localstorage only, never in this repo or the deployed client, and llm
  proposals are validated against the manifest/permission schema before
  entering the lifecycle.

try it: say/type “log my cads”, approve scope, read the diff, approve
registration, then “log my cads craving 3 anxiety 2 depression 1
discontent 4”. ask “what can you do” any time.

## run / test / deploy

- run locally: `python3 -m http.server 8000` then open
  `http://localhost:8000/` (mic/speech need https or localhost).
- static fallback: `fallback.html` is one self-contained file, same
  logic; regenerate with `python3 scripts/build-fallback.py`.
- tests: `npm test` (`node --test tests/*.test.js`). tdd intake:
  `docs/features-slice1.md` + `tests/spec/slice1.ptest`.
- deploy: dev channel via casu/driver only, never vercel:
  `node ~/workspace/casu/src/casu.js deploy metapoiesis dev`
  (manifest in deploy-budget `registry.json`; host
  `metapoiesis.dev.casuconsulto.click`). success = driver token observed
  live at `/.deploy-token` + health checks. preview promotion is oz's
  approval; prod/canonical is oz's call.

## layout

- `index.html`, `assets/` — terminal ui, embed/og identity, pwa manifest
- `src/kernel.js` — fixed kernel: turn, episodic log, registry, lifecycle
- `src/builder.js` — fixture brain + optional llm brain, proposal validation
- `src/sandbox.js` — worker (browser) / vm (node) tool sandbox
- `src/signatures.js` — overtone state signatures
- `src/app.js` — ui wiring, prosthetic speech, persistence
- `tests/` — node tests + ptest spec cases
