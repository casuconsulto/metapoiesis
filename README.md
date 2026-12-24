# metapoiesis

an experiment in a system that builds itself from scratch using
solely an audio channel: a conceptual body (the **soma**) housing a
brain (**taciturn**), given input modalities and primitives and
nothing else, building the tools it needs to make sense of what
they bring in — reactive, eventually, to the ambient environment.
the shared secret language that accretes between user and brain is
the **argot**, an emergent property, implied rather than headlined.
the sound-design vocabulary is **overtone**: sonic signatures built
from a harmonic series, an overlay translated into audio.

the full design contract is [SPEC.md](SPEC.md), including the
staged hardware ladder this software slice is stage 0 of.

## what exists now (stage 0, slice 1)

the smallest thing proving the claim — not voice chat alone, the
tool-building loop — as a mobile-first web app (sensible on desktop
too):

- **push-to-talk + text terminal.** browser speech
  recognition/synthesis are a **prosthetic**: given, labeled as such
  in the ui, scheduled for demotion as taciturn builds its own
  recognizers. text always works.
- **the tool-building loop.** an unknown need produces a tool
  proposal (what it does, what permission tier it wants) → you
  approve the scope → the tool's code is shown as a diff → its
  tests run sandboxed → you approve → it is registered and callable
  next turn by voice or text. nothing is pre-registered: the first
  tool candidate, `log-my-cads` (logging the maintainer's personal
  check-in scores), arrives through the loop only, writes to its
  local store only, and sends nothing anywhere.
- **memory.** an append-only episodic log, the tool registry, and an
  audit log of runs, all persisted in localstorage. overtone
  signatures mark state changes, always paired with a glyph + text
  label (never color or sound alone).
- **sandbox.** generated tool code runs in a web worker with no
  network access, an enforced timeout, and a store scoped per tool.
- **brain.** a deterministic fixture builder by default, so the loop
  fully works with no endpoint and no key. optionally, any
  openai-compatible endpoint can be configured in settings;
  endpoint/model/key live in localstorage only, never in this repo
  or the deployed client, and llm proposals are validated against
  the manifest/permission schema before entering the lifecycle.

try it: say or type “log my cads”, approve the scope, read the
diff, approve registration, then “log my cads craving 3 anxiety 2
depression 1 discontent 4”. ask “what can you do” any time.

## run / test

prerequisites: Python 3 to serve it, Node.js for tests. no
dependencies to install.

- deploy: casu/driver only, never vercel (manifest in deploy-budget
  `registry.json`): canonical `metapoiesis.casuconsulto.click`
  (service channel, static) and dev `metapoiesis.dev.casuconsulto.click`.
  success = driver token observed live at `/.deploy-token` + health checks.

```sh
python3 -m http.server 8000   # then open http://localhost:8000/
                              # (mic/speech need https or localhost)
npm test                      # node --test tests/*.test.js
```

`fallback.html` is a single self-contained file with the same logic
(no server needed); regenerate it with
`python3 scripts/build-fallback.py` after changing `src/`.

## structure

- `index.html`, `assets/` — terminal ui, embed/og identity, pwa
  manifest.
- `src/kernel.js` — the fixed kernel: turn handling, episodic log,
  registry, tool lifecycle.
- `src/builder.js` — fixture brain + optional llm brain, proposal
  validation.
- `src/sandbox.js` — worker (browser) / vm (node) tool sandbox.
- `src/signatures.js` — overtone state signatures.
- `src/app.js` — ui wiring, prosthetic speech, persistence.
- `scripts/` — fallback builder and the dev static server.
- `tests/` — node tests plus spec cases (`tests/spec/slice1.ptest`);
  feature intake in `docs/features-slice1.md`.
- `SPEC.md` — the contract: names, primitives, hardware ladder.
  `PRICING-NOTES.md` — per-stage hardware pricing research.

## notes

- experimental: this is slice 1 of stage 0. the soma has no limbs
  yet — no tool can reach outside the browser, and that is by
  design until the permission story earns it.
- deploys go through casu (the maintainer's infra/deploy tool);
  canonical and dev surfaces are listed under run / test above.
