# metapoiesis — spec v0

status: sketch / seed spec, written 2026-12-12 from a conversation with oz the same day;
naming and model amended 2026-12-13 (formerly the descriptive slug "audio-hud").
stage 0 slice 1 built 2026-12-21 on oz's bare "go" (see slice 1 defaults below);
hardware stages unbuilt, no purchase authorized by this document. prices are a
2026-12-12 snapshot from checked product pages, before tax and shipping, and
will rot; re-check before buying anything.


## one line

a system that builds itself from scratch using solely an audio channel: a
conceptual body (the soma) housing a brain (taciturn), given input modalities
and primitives and nothing else, building the tools it needs to make sense of
what they bring in — reactive, eventually, to the ambient environment. the
audio equivalent of HUD sunglasses is where it started; the self-building is
the point.

## names (locked 2026-12-13)

- **metapoiesis** — the project. making-of-making: the brain builds the tools
  that build its sense of the world, and those tools change what building
  means next. (overtone was the liked alternative for the project slot, ruled
  out because it competes with the Clojure music library of that name.)
- **soma** — the body. the conceptual body housing the brain; puck-shaped,
  durable-cased, worn.
- **taciturn** — the brain / onboard agent. mostly silent, speaks in sonic
  signatures; tacit is the unspoken-but-understood part, and the name sits one
  letter from tacitus, its cloud-side sibling.
- **argot** — the language. the shared secret language between user and
  brain, population of two. an emergent property, implied rather than
  headlined: it accretes from use, it is not a shipped feature.
- **overtone** — the sound. not a name but the sound-design vocabulary:
  signatures built from a harmonic series, fundamental for state, partials
  for meaning; an overlay translated into audio.

## why

oz is an audio-first person who thinks in sound, not sight. a visual HUD would
be badass, but an audio one is more desirable to him. the same shape is also
an accessibility tool: an audio-first interface that is native, not a screen
reader bolted onto a visual system. a blind user gets announcements,
conversation, and environmental cues through the same channel; signs and
obstacles are out of scope for a mic-only device, and a camera is not smuggled
in — adding one changes the whole device and would be its own decision.

the standing objection: a phone plus earbuds already does most of this. the
hardware only earns its existence through discipline — no screen, one button,
open ear, always on the body, durable enough to forget about. the moment it
becomes a phone remote, it is pointless.

## principles

1. **the soma is a conceptual body housing a brain.** it has input
   modalities; the inference layer is the brain itself (taciturn), with
   access to the input modalities, whatever data they bring in, and nothing
   else. it is up to the brain to build the tools to make sense of them with
   the primitives it has available. the primitives list is therefore the
   constitution: it defines the world the brain can ever have (its umwelt),
   and choosing it is the most consequential design decision in the project.
   cognition lives in the cloud at first; perception migrates to the edge
   over time (see compute split).
2. **the system builds itself; the device doesn't change.** it ships bare
   bones. tool-building is sense-making before it is feature-adding: the
   first tools are for segmenting the stream, recognizing recurring sounds,
   telling the user's voice from the room. the agent also builds the system
   up from what the user tells it they need, asking spoken
   follow-up questions the way Gemini CLI pops up dialogues when it needs a
   decision — except applied to the whole control surface. capabilities,
   routines, and preferences accrete server-side. destroying the puck loses
   hardware, not the system; a replacement re-pairs and everything learned is
   still there.
3. **audio-native, not a screen read aloud.** speech for content, short sonic
   signatures for state (listening, thinking, done, error, ambient alert),
   each a learnable motif. voice assistants talk too much because they
   translate a visual interface; this one doesn't have to.
4. **reflexes local, thought in the cloud.** wake word, voice activity,
   hum/command classification, noise suppression, and echo cancellation belong
   on-device as soon as hardware allows. LLM inference stays cloud.
5. **ambient listening is gated, never a raw stream by default.** local
   detectors (wake phrase, throat signal, sound events) decide when the cloud
   pipe opens. a physical mute is required, not a software toggle.
6. **the argot is the user's.** the emergent secret language (below) is inspectable,
   editable, exportable data. a secret language you can't take with you is
   lock-in wearing a cooler outfit.
7. **durable is core, not an accessory.** always on the body means dropped,
   sat on, rained on, knocked off a bus seat. sealed puck, no screen to
   crack, a button findable by touch. the case is part of the design from
   stage 1, and can double as a heatsink at the Pi stage.

## primitives — the constitution (tacitus proposal, folded in 2026-12-13)

if taciturn gets the modalities and nothing else, what exactly is on the
list? a flat list is the wrong shape: primitives come in kinds, and the
kinds have different politics.

first, the honest admission: taciturn is not tabula rasa. the brain is an
LLM; it arrives already knowing language, already knowing what a bus is,
what a calendar is, what a hum probably means. "nothing else" cannot mean
no prior cognition — that ship sailed in pretraining. what it can mean, and
what makes the model real instead of theatre: **no prior access**. the
brain knows what tools could exist; it has none of them until it builds
them against the senses it actually has. the constitution constrains
access, not knowledge. saying this out loud matters, because otherwise
every design review quietly smuggles competence back in through the brain's
memory of how assistants usually work.

### senses (input modalities — given, not built)

- ambient audio in (the world)
- throat/contact audio in (the user; later stage, but design for two
  channels from day one — own-voice vs room is a sense distinction, not a
  tool)
- button (touch; the one deliberate, unambiguous signal)
- clock (time is a sense; without it there is no "recurring," no rhythm,
  no developmental order)
- proprioception: battery, mute state, link state, charging. a body that
  can't feel itself dying will die silently mid-sentence.

### effectors (output modalities — given, kept poor on purpose)

- audio out, two registers: overtone signatures for state, speech for
  content. speech is the dangerous one — it lets the brain narrate instead
  of signal. maybe speech starts rationed and earns bandwidth.
- vibration, if the soma ever has a motor: one bit, private, works in
  noise. the cheapest effector there is.

### organs (internal primitives — given, but minimal)

- append-only episodic log: everything sensed, timestamped, never edited.
  memory above this layer (summaries, lexicon, preferences) is built.
- sandbox execution: run code it writes, no network by default, resource
  caps. this is the organ that makes metapoiesis more than a metaphor.
- tool registry: name to manifest to version. registration is a primitive;
  what gets registered is not.
- attention gate: something decides what wakes the brain. reflex-tier
  detectors (voice activity, throat signal, button) are given; anything
  smarter — "that sound matters" — must be built and taught.

### limbs into other bodies (world access — not senses, ration hardest)

- network egress is not a modality. it is a limb reaching into other
  people's systems. every api key handed over pre-built is a tool the brain
  didn't have to make sense of. proposal: egress starts as raw http to an
  allowlist of exactly nothing, and each destination is added by oz, in
  conversation, as a deliberate act — the way you'd hand a creature a new
  organ.
- sending/spending/deleting stay behind the permission tiers in the
  tool-building section. a limb is not a sense and shouldn't inherit a
  sense's trust.

### forbidden smuggles (competence that must be built, not given)

- transcription. the big one. if speech-to-text is a primitive, argot never
  emerges — english arrives pre-parsed and the hums stay a party trick. but
  without it, stage 0 can't converse at all. honest staging: transcription
  is a *prosthetic* — given at stage 0, labeled as such, with a plan to
  demote it as the brain builds its own segmenters and recognizers for the
  user's voice. prosthetics are fine. unlabeled ones are how the
  constitution rots.
- speaker identification, sound-event labels ("dog barking"), location
  semantics ("home"). raw gps coordinates are arguably a sense; "you're at
  bouldin" is a tool. keep the line there.
- calendar, contacts, cads, bus schedules: all tools. log-my-cads as first
  built tool still works under this constitution — it's the brain reaching
  a limb oz granted, through code it wrote.

### developmental order (what gets built first, if the model holds)

1. segment the stream into events (silence is the first concept)
2. own-voice vs room (throat channel makes this learnable)
3. recurring sounds get names; names become argot seeds
4. time patterns: daily rhythm, meeting-shaped holes in the week
5. only then: world tools, in the order oz's life demands them

babble before language, reflex before intention — but with the admission
that the brain is a very literate baby.

open within this section: is the prosthetic framing acceptable — stage 0
ships with transcription and speech given, explicitly labeled, demotion
planned — or does purity win and stage 0 starts dumber and stranger,
signatures and hums first, conversation later? that choice decides whether
metapoiesis is a developmental experiment with a useful assistant growing
inside it, or a useful assistant with developmental decoration.
slice 1 default (2026-12-21, oz's "go", spec-means-build): prosthetic
framing adopted for stage 0. browser web speech recognition/synthesis are
given, labeled prosthetic in the ui, demotion planned; text input always
works. purity remains available as a later experiment, not the default.

## architecture

four layers:

```
  body layer      headset (normal -> bone conduction), throat patch (later)
       |          ambient mic hears the world; throat hears the user
  puck            button, battery, cellular (SIM), audio codec, identity
       |          ESP32-class first; Raspberry Pi-class eventually
  cloud agent     speech recognition (until edge), LLM, tools, memory,
       |          speech synthesis, capability/routine registry
  growing system  capabilities, routines, preferences, and the secret
                  language lexicon, all server-side and user-owned
```

every audio stream carries timestamps from capture, and the body-to-puck link
is an abstraction from day one, so swapping cable for radio (or normal headset
for bone conduction, or cloud transcription for edge) doesn't change what the
layers above see. throat, ambient, and output streams stay in sync regardless
of transport, because the throat signal gates the ambient mic.

## interaction modes

three doors in:

- **button:** explicit prompt. press, speak, release or let voice-activity
  detection end the turn. the unambiguous path; always available, including
  when wake-word detection fails in noise.
- **wake phrase:** passive local listening for a vocal prompt. the detector
  runs on-device; audio before the wake phrase does not leave the puck.
- **ambient:** the device takes in environmental audio and speaks up based on
  what it hears (announcements, alarms, a name called, a bus arriving).
  opt-in modes with explicit scope, local sound-event detection first, cloud
  only on events. ambient results from stage 1 (closed-ear headphone) will be
  pessimistic, not representative — don't kill the idea based on a test where
  the hardware blocked the world it was supposed to hear.

barge-in is required: the user can interrupt speech output mid-sentence, by
button, wake phrase, or taught hum. local acknowledgment signatures play
immediately on input so the device feels responsive while the cloud is still
thinking.

## the growing system

the agent starts with a minimal kernel: conversation, memory, a small tool
set, and the ability to ask clarifying questions. when the user asks for
something the system can't do yet, the agent's job is to negotiate it into
existence: ask what they need, propose a capability or routine, confirm scope
and permissions, then register it server-side. the next time, it's just there.

guardrails, because a system that builds itself can also build itself wrong:

- new capabilities that act in the world (send, spend, delete, schedule) need
  explicit confirmation at creation and stay revocable.
- every capability is listed in a registry the user can inspect by asking
  "what can you do" and prune by voice.
- the agent proposes; it does not silently absorb new authority.

### tool-building, specifically

oz's clarification (2026-12-12): the growing system is not just routines and
preferences. it builds tools as it goes, the way tacitus builds a script when
something needs doing. need arises in conversation, a tool gets written,
tested, and kept, and the system is permanently more capable than it was
that morning. this works with the web frontend too — the frontend is a
terminal; the tool-building happens behind it.

implementation sketch (tacitus proposal):

- **kernel vs tools.** the kernel is fixed and small: conversation, memory,
  the tool registry, the sandbox runner, permissions, and the builder loop
  itself. everything else is a tool. the agent can build tools; it cannot
  modify the kernel or its own permissions.
- **a tool is a directory in a git repo:** manifest (name, description,
  input schema, declared permissions, entrypoint), code, tests, and a
  readme saying why it exists and who asked. granular commits, tests in the
  repo, rollback by git — the same discipline as every other project.
  exposing each tool through an MCP-shaped interface means any future agent
  or puck can call it, and the manifest's declared verbs are where the caps
  negotiation idea plugs in.
- **lifecycle:** need detected in conversation -> agent proposes the tool in
  spoken dialogue (what it will do, what it needs access to) -> user
  confirms scope -> agent writes it in the sandbox -> tests run -> dry-run
  against real inputs where safe -> registered -> callable by voice or hum
  from the next turn on -> usage and failures logged -> repaired, versioned,
  or retired by voice.
- **permission tiers:** read-only local, network read, local write, and
  external write/send/spend. the first tiers can be standing grants; the
  last needs confirmation per tool at creation and stays revocable. secrets
  are referenced from a vault, never written into tool code.
- **sandbox:** stage 0 runs tools server-side in a per-user sandbox with no
  network by default, resource limits, and an audit log of every run. at
  the Pi stage, tools can migrate onto the puck for offline/local work; the
  ESP32 stages only ever invoke tools, never host them.
- **the web frontend is the approval surface** the hardware won't have:
  watch a tool being built, read the diff and test results, approve or
  reject with a tap — or approve by voice and ignore the screen entirely.
- **routine vs tool vs capability:** a routine is configuration (when X,
  do Y), a tool is code (a new verb), a capability is a permissioned
  external reach (send mail, spend money). the builder loop creates all
  three, but they carry different confirmation weights.

example: "tell me when the 7 bus is five minutes out" -> the agent proposes
a transit-checker tool plus a schedule plus a hum alert, writes and tests
the checker against the transit feed, registers it, and from then on "bus?"
is a one-word command and the alert hum means something specific. the
system that ships bare bones is not the system oz lives in a month later.

## argot — the emergent secret language

an emergent implication oz named and liked: a private language between user
and agent, taught by the user and learned over time. it starts explicit —
"this hum means dismiss that," "this pattern means log it and don't talk" —
and compresses with use, the way shorthand develops between people who work
together for years. with a throat patch, much of it can be non-speech:
hums, clicks, throat sounds that read to bystanders as a guy humming quietly
on the bus while commands are being issued.

design rules:

- meanings are proposed and confirmed, never silently inferred into action.
  drift is the failure mode: one day a hum does something never taught.
- there is a repair move: "no, that meant the other thing" re-teaches.
- the lexicon is user-owned, inspectable, and exportable (principle 6).
- classification of taught sounds is a tiny personalized model — ideal edge
  inference: instant, offline, private. frequent commands get a local fast
  path; open-ended speech takes the cloud slow path.

this rhymes with the euthymia encoding idea: the player creates their own
labels for an alphabet and verifies them through experiment rather than being
handed a syntax. here, the language isn't shipped; it's negotiated into
existence, and the negotiation is the product.

## compute split

tiers, in the order hardware can support them:

- **microcontroller tier (ESP32-S3 class):** wake word, voice-activity
  detection, noise suppression, echo cancellation, fixed-vocabulary command
  recognition, taught-sound (hum) classification, sound-event detection.
  Espressif's ESP-SR stack covers much of this; its MultiNet is a
  fixed-vocabulary command recognizer, not general transcription.
- **Pi-class tier:** streaming edge transcription (Moonshine / Vosk /
  sherpa-onnx class models), local text-to-speech for signatures and short
  replies, model-based audio processing (own-voice identification, speaker
  separation, richer sound classification), and a degraded offline mode:
  notes and taught commands still work with no signal.
- **cloud tier:** LLM inference, long memory, tools, capability building.
  stays cloud by decision, not by limitation.

edge transcription changes what leaves the body: text instead of raw audio.
ambient mode can transcribe locally and send only events or summaries. the
throat patch makes it energy-feasible — the transcription model wakes when
the user's larynx says they're speaking, instead of chewing audio all day.

the mature puck is probably two processors: an ESP32 sentinel (wake, throat,
button, hums; milliwatts) that wakes a Pi-class chip only for transcription
and sessions. reflex chip and perception computer, each doing the job it's
shaped for. a Pi idles at watts, boots slowly, corrupts SD cards when power
is yanked, and is a fragile dev board; the end state is a compute module on
a custom carrier with eMMC, proper power management, and integrated cellular.

## connectivity and the data budget

the SIM and always-on connection are load-bearing, but "always connected"
means signaling and text, not a permanent audio stream. the math that
matters: Opus at ~16 kbps is ~7 MB/hour one way. a two-hour-a-day
conversational habit is roughly 400–600 MB/month of audio both ways. IoT SIM
pricing is per-megabyte (Hologram-class plans run roughly $1/SIM/month plus
a few cents per MB on global profiles, and much more per MB on some US
profiles — verify the actual profile before buying a modem or SIM), so
streaming raw audio over an IoT SIM can cost more per month than the
inference. consequences:

- codec bitrate is a budget decision, not just a quality one.
- edge transcription is also a data-cost feature: text is nearly free.
- Wi-Fi and phone tethering are legitimate transports for dogfooding; the
  cellular path must prove itself on signaling, text, and short audio.
- a prepaid low-data SIM (e.g. 500 MB over years) suits text/signaling only;
  it is not an audio-streaming plan.

## power, charging, durability

- wireless trades breakage for charging, and charging is the sneakier
  failure: a cable breaks once and you know it; three batteries means three
  ways to be silently dead. charging is one ritual — a single dock or case
  for puck, headset, and patch — with battery state spoken proactively
  before it matters.
- the wired input is not legacy; it's the lifeline. wireless dead, plug in,
  you're back, charging while you use it.
- the throat patch is the hardest piece to make wireless: tiny, sweaty,
  needs constant contact, no room for a real battery. intermediate topology:
  patch wired into the headset, headset wireless to the puck. fully
  independent patch last, if battery physics cooperate.
- oz owns a Creality Ender-3 V2, so early durable cases can be 3D-printed
  and iterated at filament cost instead of bought.

## privacy and safety

- physical mute switch; visible/tactile listening state; wake-gated capture.
- ambient mode scopes are explicit and time-boxed; bystander speech is not
  retained by default. what is retained, and for how long, is a user setting
  the agent can state on request.
- the lexicon, routines, and memory are exportable and deletable.
- no medical, navigation-safety, or obstacle-detection claims. it hears; it
  does not see. accessibility framing stays honest about that line.

## the ladder

one variable at a time. each stage earns the next. the risky part was never
the transducers — bone conduction and throat patches are buyable hardware.
the unproven thing is the loop: does a bare-bones system that grows by
conversation feel good to live in?

### stage 0 — software dogfood, phone as puck (pre-deliverable)

normal wired headset into the phone oz already owns; the phone is the puck,
the network, and the battery. proves the conversation loop, the growing
system, sonic signatures, and taught hum commands through a normal mic
(not private, not noise-proof yet) for approximately the cost of a headset
if one isn't already owned. this is validation, not the first deliverable.

oz's phone is an iPhone and native apps are hard to get onto it, so stage 0
is a web app (oz, 2026-12-12): HTTPS page / installable PWA, mic via
getUserMedia, audio streamed to the server over websocket, speech and
signatures back down. known iOS web limits, stated plainly: no true
always-listening wake word in a browser, ambient mode is foreground-only,
background/lock-screen audio is fragile (the la.playa probe showed the
playback audio session surviving a short hidden window on oz's phone;
longer lock is unproven), and the button becomes an on-screen push-to-talk
unless the headset's inline button can be captured. stage 0 therefore
proves the loop in push-to-talk form; wake phrase and ambient wait for
real hardware. that is an acceptable trade: the loop is the unproven part.

oz currently has no headphones at all, so stage 0's one purchase is wired
headphones for the iPhone: either Lightning earbuds directly, or (better)
a Lightning-to-3.5mm adapter plus a standard TRRS headset, because that
same headset carries forward to the stage 1 puck instead of being
stranded on the phone connector.

exit criteria: oz reaches for it unprompted for a week; the agent has built
at least a few capabilities by negotiation; ambient mode's nag/help ratio is
measured, knowing stage 0/1 hardware makes it pessimistic.

### stage 0 slice 1 — built 2026-12-21 (defaults chosen by building)

smallest thing proving the claim: the tool-building loop, not voice chat
alone. iphone web app terminal (mobile-first, sensible desktop),
push-to-talk + text, episodic log, overtone signatures, tool registry.
unknown need -> proposal (what, permission tier) -> oz approves scope ->
code shown as diff -> tests run sandboxed -> oz approves -> registered ->
callable next turn by voice/text. defaults labeled:

- prosthetic transcription/speech via web speech apis, labeled in ui,
  demotion planned; text fallback always. (prosthetic-vs-purity default:
  prosthetic, see primitives section.)
- brain: deterministic fixture builder by default, so the loop is
  demonstrable/testable with no provider and no key. optional
  openai-compatible endpoint oz configures locally (localstorage only,
  never repo/client); llm proposals validated before lifecycle. no new
  paid provider chosen.
- sandbox: web worker, network globals stripped, timeout, per-tool scoped
  store; permission tiers declared in manifest; audit log of runs.
  stage 0 sandbox is in-browser, not the server-side sandbox sketched
  earlier — deviation recorded; server sandbox returns when tools need
  limbs beyond the phone.
- persistence: localstorage (episodic, registry, audit, stores). tools
  are not yet git-repo directories; registry manifests carry provenance.
  git-backed tool repo remains the target shape.
- log-my-cads is the first tool candidate and arrives through the loop
  only, never pre-registered; local-write store only, no cads-api limb
  granted yet.
- deploy: dev channel via casu/driver (`metapoiesis.dev.casuconsulto.click`),
  embed/og identity declared in package.json `casu.embed`; preview/prod
  remain oz's calls. owed device check: oz iphone mic + speech prosthetic.

### stage 1 — first hardware deliverable: wired puck, normal headset

ESP32-S3-class puck with button, battery, durable (printed) case, cellular
modem + SIM, wired normal mic/headphone. cloud transcription, cloud LLM,
cloud speech. wake word and voice-activity detection on-device if the board
supports it; button is the guaranteed path.

this is the "how much money to start dogfooding the real thing" stage.
integration honesty: an audio dev board plus a modem breakout plus power is
a bench prototype in a printed box, not a product. antenna placement, modem
power spikes browning out the ESP32, and audio codec wiring are the known
time sinks; budget a spare board.

exit criteria: a full day out of the house on cellular only, no phone
involved; battery lasts the day; case survives being dropped and sat on.

### stage 2 — bone conduction

swap the normal headphone for one-sided bone conduction with mic. the ear
opens; ambient mode becomes representative for the first time. nothing above
the transducer layer changes.

exit criteria: intelligibility in street/bus noise measured against stage 1;
ambient mode re-judged on representative hardware.

### stage 3 — throat patch, dual mic

piezo patch at the throat (the input equivalent of bone conduction) plus
the ambient mic. the throat signal gates everything: the system always
knows whether a voice is oz's or a bystander's. non-speech commands become
private and noise-proof; the secret language gets its real channel.

known costs: throat-mic audio is muffled (mouth consonants are missing),
whispering barely registers, placement/contact pressure/sweat matter, and a
neck patch is socially visible. mitigation: single-user adaptation — the
cloud side learns oz's specific throat-mic voice, which no mass-market
product bothers to do. a jaw/temple bone-conduction mic in the headset frame
is the less conspicuous, worse-contact middle option.

exit criteria: own-voice gating false-accept/false-reject rates measured in
real rooms; taught hum vocabulary works on a bus.

### stage 4 — wireless topology

architecture was wireless-first from the start; implementation goes wireless
here. headset wireless to puck first (patch wired into headset), independent
patch last. wireless latency is an acceptable tax: the cloud round trip
dominates, and local acknowledgment signatures mask the rest. wired remains
available as lifeline and charger.

exit criteria: a week with no cable except charging; no silent-dead-battery
failures; barge-in still feels instant.

### stage 5 — Pi-class edge perception

the puck grows a Raspberry Pi-class chip (sentinel ESP32 retained): edge
streaming transcription, local speech for signatures/short replies,
model-based audio processing, offline degraded mode. text, not audio,
crosses the cellular link by default.

exit criteria: a day of dogfooding with cellular data use measured in
kilobytes-to-low-megabytes; transcription quality at the edge compared
honestly against cloud; battery still lasts the day with the sentinel
waking the Pi only for speech.

## pricing

checked on product pages 2026-12-12, US merchants, in stock unless noted,
before tax and shipping. one representative option per category, not a
shopping list to buy blind — compatibility caveats are part of the price.

### stage 0 — phone as puck: $0–4

a wired TRRS headset is the only purchase if one isn't already owned
(Adafruit's cell-phone TRRS headset, $3.95, is the placeholder pick).
everything else is software on the phone oz has.

### stage 1 — wired puck, normal headset: $167.75 in parts

| part | pick | price |
|---|---|---|
| ESP32-S3 audio board | Espressif ESP32-S3-KORVO-2 (DigiKey) | $50.00 |
| LTE modem | DFRobot SIM7600G Cat-1 module (DigiKey) | $59.00 |
| LTE antenna | SparkFun wide-band flex antenna | $9.95 |
| battery | LiPo 3.7V 2500mAh (Adafruit) | $14.95 |
| charger/power | Adafruit PowerBoost 1000C | $19.95 |
| enclosure | Adafruit flanged weatherproof enclosure, IP65 | $9.95 |
| wired headset | Adafruit TRRS earbuds with mic | $3.95 |
| **total** | | **$167.75** |

caveats that can move the total: the Korvo-2's 3.5mm jack is primarily
playback, so the headset mic may need a TRRS breakout into a mic input; the
PowerBoost's 1A may be marginal against SIM7600 transmit peaks (bulk
capacitance or a beefier boost stage if it browns out); the enclosure fit
is tight and the stack must be measured; confirm the carrier/IoT SIM plan
accepts the modem's IMEI and bands (US LTE-FDD B2/B4/B5/B12/B13/B25/B26/B66;
no B14/B71). printed case on the Ender-3 V2 can replace the bought
enclosure at filament cost.

realistic money-to-get-together for stage 1: **~$200–230**, allowing for
tax, shipping from three merchants, interconnect cables, a SIM, and one
spare/spoilage item. a Wi-Fi/tether-first variant that defers cellular
drops the modem and antenna: $98.80 in parts, ~$120–140 realistic — and
arguably the smarter first spend, since the loop is the unproven part and
cellular is a known quantity that can be added once the loop earns it.

recurring: SIM/data (see data budget — profile-dependent, potentially the
dominant cost if streaming audio) plus cloud speech/LLM/TTS usage, which
scales with conversation volume and is not priced here because provider
choice is an open question.

### stage 2 — bone conduction: +$134.95

Shokz OpenComm2 2025 Upgrade, $134.95 sale / $159.95 list at shokz.com.
wireless Bluetooth, boom mic, 16h talk; no wired Shokz option exists, so
this stage quietly starts the wireless topology whether planned or not —
note the ESP32-S3 has no Bluetooth Classic, so pairing this headset
directly to an S3 puck is not a given; a Pi-class puck or a Bluetooth audio
module may be forced earlier than stage 4. the UC variant with USB adapter
is $169.95 sale and only matters for computer pairing.

### stage 3 — throat patch: +$15–56

two routes: a ready throat-microphone headset with 3.5mm plug
(EarHugger, $56.00) or a piezo contact mic element (Patchwork Cables,
$14.99, needs a preamp, disc size unstated — verify throat fit). budget
the $56 route for a working reference, the $15 route for experiments;
both may end up bought.

### stage 4 — wireless topology: allowance, not checked

no single product; charging dock/case, possible Bluetooth audio module,
spare batteries. allowance $30–80, labeled an estimate. the bone
conduction headset from stage 2 is already wireless, so this stage is
mostly power and pairing discipline, not transducers.

### stage 5 — Pi-class edge: +$288.90–398.80, with replacements

| part | pick | price |
|---|---|---|
| computer | Raspberry Pi 5 8GB (PiShop.us) | $175.00 |
| LTE HAT | Waveshare SIM7600G-H Cat-4 HAT (PiShop.us) | $84.95 |
| battery/UPS | Waveshare 3S 5V/5A UPS module (PiShop.us) | $28.95 |
| AI accelerator (optional) | Raspberry Pi AI Kit, Hailo 13T (Adafruit) | $109.90 |
| **total with accelerator** | | **$398.80** |
| **total without** | | **$288.90** |

caveats: Pi 5 board only — add 27W USB-C PD supply, microSD, cooler, case;
UPS needs 3x 18650 cells not included and is bulky; LTE HAT is Pi-5-sized
and stacking it with the AI HAT needs mechanical/GPIO checking; the Hailo
kit is optional because streaming transcription models run on Pi CPU.
the cheap path, Raspberry Pi Zero 2 W at $17.25–19.00 list, was out of
stock at all three merchants checked — if it returns, a Zero-based edge
puck is a different, much cheaper stage 5 with weaker transcription.
stage 5 replaces stage 1's puck parts rather than stacking on them, so
gross ladder spend overstates the finished device's parts value.

### whole ladder, gross

buying every stage in sequence at these prices: roughly **$750–850** in
parts before tax, shipping, data, and cloud usage — spread across five
decision points, each of which can stop the ladder. the only money that
has to exist to start dogfooding is stage 0's ~$0, or stage 1's ~$200.

## decision log

oz's decisions (2026-12-12 conversation):

- audio HUD over visual HUD, because he thinks in sound, not sight.
- dumb puck + SIM + always-on connection; inference cloud-based because edge
  capacity on ESP32-class hardware won't carry it.
- the AI builds the system up from what the user tells it; bare bones start.
- button prompt, passive wake phrase, and ambient environmental listening
  are all wanted modes.
- accessibility for blind people is part of the framing.
- durable case is a requirement.
- ambient mic plus piezo throat patch for vocal commands.
- secret language taught by the user, learned over time.
- wireless is the ultimate goal and primary input, wired available, latency
  tax acceptable, rechargeable battery pack envisioned — but the first
  deliverable focuses on a wired design.
- first deliverable: normal mic and normal headphone. bone conduction and
  throat patch later.
- edge inference developed over time for simple things: transcription at
  the edge if possible, model-based audio processing; LLM stays cloud.
- the puck eventually becomes Raspberry Pi-class.
- spec and ladder pricing requested 2026-12-12; dogfooding is the goal,
  timing is "not anytime soon" but worth starting to work on.
- stage 0 runs as a web app on his iPhone (native apps are hard to get on
  it); he needs wired headphones, currently has none.
- the system on the chip builds tools as it goes, like tacitus building a
  script when something needs doing; the web frontend can host that loop
  too, implementation to be figured out.

oz's decisions (2026-12-13 naming conversation):

- three names, not one: the project, the device/body, and the onboard agent.
- metapoiesis the project (making-of-making); overtone liked for its aspect
  (audio overlay as an overtone layer) but ruled out as a name because it
  competes with the Clojure music library; overtone stays as the sound-design
  vocabulary.
- soma for the body, taciturn the brain, argot the language — all approved
  by oz, stack locked 2026-12-13.
- the shared secret language is an emergent property, implied, not the
  headline. the interesting core: a system that builds itself from scratch
  using solely an audio channel, reactive to ambient environmental inputs
  (eventually).
- model: the puck/soma is a conceptual body housing a brain; the inference
  layer is the brain itself, with access to the input modalities and their
  data and nothing else; it builds the tools to make sense of them with the
  primitives available.
- primitives sketch (five kinds: senses, effectors, organs, limbs, forbidden
  smuggles; no prior access rather than no prior cognition; transcription as
  labeled prosthetic) folded into this spec on oz's instruction
  2026-12-13; the prosthetic-vs-purity question inside it remains open.

tacitus proposals (not oz decisions until he says so):

- stage 0 phone-as-puck validation before spending on stage 1 hardware.
- sonic signatures as the state language; speech only for content.
- lexicon governance: proposed-and-confirmed meanings, repair move,
  exportable user-owned lexicon.
- two-processor mature puck (ESP32 sentinel + Pi-class perception).
- patch-wired-into-headset as the intermediate wireless topology.
- single charging dock ritual; wired input as lifeline/charger.
- data-budget framing: cellular for signaling/text/short audio; edge
  transcription as a data-cost feature.
- printed cases on the Ender-3 V2 for early durability iteration.

open questions:

- prosthetic framing vs purity: slice 1 default adopted 2026-12-21 —
  prosthetic given and labeled, demotion planned. purity experiment still
  open for a later slice; oz can overrule the default.
- the primitives list in detail: the five-kinds taxonomy is folded in, but
  exact boundaries (gps as sense vs tool, speech rationing, egress
  allowlist process) are still to be argued.
- which cloud agent/brain: tacitus, a fresh agent, or provider-agnostic?
- cellular profile economics: which SIM plan actually applies in Austin,
  and does a consumer data SIM beat IoT pricing for audio volumes?
- modem choice and US band support; Cat-1 vs Cat-M (bandwidth vs power).
- how much ambient retention, if any, oz actually wants.
- accessibility: design with blind users, or personal device first?
- does stage 1 need cellular at all to dogfood, or Wi-Fi/tether first with
  the modem added once the loop proves itself?
