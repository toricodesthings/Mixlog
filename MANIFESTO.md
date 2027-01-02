# Mixlog Manifesto

> **Every version, one place, any room.**
> The session folder you never have to go looking for.

This is the one document that says **why** Mixlog exists and **what it will never become**.
It changes rarely, and only on purpose. Once there is code, how it works lives in the `AGENTS.md` files and what shipped when lives in `CHANGELOG.md`.

**Mixlog is the studio wall, not a file server.** Every song in progress hangs on it: its bounces, its masters, its artwork, its Canvas loop, its video. You walk up, you press play, and you hear the right version. You never translate between how you think about a song ("the new master, the one with the louder vocal") and how a computer stores it (`final_FINAL_v3 (2).wav`). Mixlog speaks the musician's mental model, never its own. If two things feel different in your head, they look different on screen. If they feel the same, they look the same, whatever the storage says. Every screen answers the question you are actually asking, in the order you'd ask it, and says each thing **once**.

**Success:** on the bus, headphones in, you open Mixlog, tap the track, and it plays master v7. You *know* it's v7, you know what changed since v6, and you didn't dig through Discord to find it. Not organised. Not productive. **Sure.**

---

## 1. Who it's for

**One artist: the person who deployed it.** Mixlog is open source, public on GitHub, and meant to be cloned and forked, but every deployment belongs to exactly one person. There are no teams, no tenants, no sign-up page. If you fork it, you get your own Mixlog on your own Cloudflare account, holding your own music.

That person:

- bounces constantly, and a "small change" can touch the mix, the master and the instrumental at once
- tests on every speaker they can find (the car, the gym, cheap earbuds, a friend's monitors) with a quick 320 kbps MP3, and only saves the final WAV once it's right
- has a release spread across a WAV, square artwork, a looping vertical Canvas, a music video, and whatever the next platform asks for
- is allergic to admin work, file-naming rituals, and tools that feel like a corporate drive

The system must **absorb all of that without breaking**: a frantic night of twelve bounces and a quiet month where nothing changes, with no mode toggle.

---

## 2. The laws

**The one invariant:** a bounce must never get lost while its song is still becoming itself, and finding the right one must never take thought. A new capability must *lower* the number of decisions per release. If it adds configuration, naming rules, required fields, or noise, it does not ship. Keep the capability; move its weight into useful defaults and optional detail. Fewer visible controls must never mean fewer ways to act.

Every feature obeys these seven laws:

1. **Ten-second comprehension.** Anyone understands a screen's purpose in under 10 seconds. One obvious primary action, clear labels, visible cause and effect. On a track, that action is **Play**.
2. **Progressive discovery.** Deep, never front-loaded. First layer: play the current version. Second: switch versions, compare, read notes. Third: specs, loudness, history, keyboard shortcuts. Label the way to deeper actions; shortcuts and gestures deepen a feature but are never the only way in.
3. **Visible trust.** Anything that touches your files shows its state beside the file: uploading, resuming, stored, saved on this device, failed with a retry. "Uploaded" means safely in the cloud, never "the browser sent some bytes". Nobody should wonder whether a bounce survived.
4. **Intact identity.** A version is never edited, only followed: in Upcoming its file and its number never change, only the lane it's filed in (a mix becoming a master is still v3). Uploading never overwrites. Artwork stays artwork, and what was released stays exactly what was released until the artist, asked first, replaces a wrong file. No silent replacement, ever.
5. **At home on every device.** At phone size Mixlog feels like a well-made native music app: safe areas respected, play and switch thumb-reachable, sheets with real physics, layouts recomposed rather than shrunk. Playback never stops because you navigated. Keyboard, pointer and assistive technology deserve equal care. Responsive is the minimum.
6. **Calm before power.** Priority order: **clarity → calm → confidence → speed → power**. Never reversed. Craft is whether the whole flow works on a phone on bad cellular at the gym, as well as how it looks.
7. **The song's shape, not the schema's.** Things are grouped, named, and placed by how they feel to an artist, not by how they're stored. A single feels like one thing, so a single's release and its track are one page. One thing, one name, one place per screen. Never show the same file twice; never make the user choose a storage model to say what they mean.

### The eight principles, before every screen

Apple's [design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), read for Mixlog. The laws say what must hold; these are how a screen gets there. **Walk all eight before designing or changing a page**, in order, and answer each one for that page. A page that can't answer one isn't designed yet.

| Principle | In Mixlog | Ask of the page |
|---|---|---|
| **Purpose:** make something meaningful | Every screen exists to hear the right version or ship it. Build that part great; cut what serves neither. | What is this page for, in one sentence, and is its main control that? |
| **Agency:** let people do things their own way | Straight to the music: Play is one tap from wherever a version shows. No forced flows; every move undoes. | Can I reach the thing and act on it without a detour, and take it back? |
| **Responsibility:** act in the artist's best interest | Originals are sacred; say what a move keeps and erases before it happens. Nothing collected that the music doesn't need. | Does it say plainly what happens to my files, before it happens? |
| **Familiarity:** build on what people know | A track row reads like a streaming app's (play, title, length); a stack reads like a tape log; the cameos are a real desk. The same thing looks and acts the same everywhere. | Would someone who uses a music app and a DAW know what each element does without being told? |
| **Flexibility:** adapt to every context | The bus, one hand, bad signal; the studio, a mouse and keys; a screen reader. Content stays where it was across sizes. | Does it work with a thumb, a keyboard and a screen reader, on a phone and a wide screen? |
| **Simplicity:** be clear and direct | Each fact once. Icons and readouts over sentences. Hierarchy reads the way the eye moves: left to right, top to bottom, most important first. Detail sits one layer down. | Is anything said twice, and does the eye land on the right thing first? |
| **Craft:** care about every detail | Tabular figures, aligned columns, both themes, reduced motion, the resting frame of every loop. Checked in the running app on a phone. | Did I look at it, at both sizes, in both themes? |
| **Delight:** make it human | Certainty first, then wonder: a meter that dances to what's playing, a light you didn't expect. Never decoration that slows the music. | Does it feel like a studio at blue hour, and does the delight stay out of the way? |

---

## 3. The product model

**Objects:** Release, Track, Version, Note, plus each release's Details. Everything else is derived.

- **Release:** a single, EP or album: the way a distributor sees your music. Its tracks in order, its artwork, its date if one exists. Every track belongs to one; a new idea is simply an upcoming single. A release is **Upcoming** while it's in development (light on details, heavy on versions, every new master A/B'd against the last) and moves to **Releases** once it's stamped released: a done deal.
- **Track:** the song. The thing you actually think about. Valid with a title and one file; everything else is optional. **A track must be valid even if 80% of it is empty.**
- **Version:** one immutable file, numbered within its song (a track's mixes and masters share one sequence: *Mix v2*, *Master v3*) or within its kind (*Instrumental v1*), with an optional one-line note on what changed.
- **Note:** a thought about a version, pinned to a moment (*1:12: hi-hat still harsh*) or to the whole file.

**Each kind is a stack.** A track holds one stack per kind of file. The newest sits on top; nothing underneath is lost while the release is Upcoming.

| Kind | What it is | Lives on |
|---|---|---|
| **Mix** | Pre-master bounces, usually MP3 tests | Track |
| **Master** | MP3 tests while it's still moving, then the final WAV that goes to streaming | Track |
| **Instrumental · Acapella · Stems** | Alternates for sync, remixes, live | Track |
| **Artwork** | The cover: one per release, a PNG or JPG; a new one replaces it | Release (a single's release *is* its track) |
| **Canvas** | The short vertical loop for Spotify | Track |
| **Video** | Music video, visualiser, teaser | Track or Release |
| **Other** | Anything that doesn't fit yet | Track |

Kinds are a short fixed list, not user configuration. A new kind earns its place by being needed for a real release, twice.

**Mix, Master, Final.** In Upcoming a track lives in three lanes: its **mixes** (the bounces before mastering), its **masters**, and one **final**, the master the artist filed there: what you'd release today. *Newest* is what you bounced last; the final is what you chose, and nothing becomes the final behind your back. Moving a version between lanes is one drag, two taps or Alt+↑/↓, in any direction, and it undoes the same way; the file and its number stay. Alternates (instrumental, acapella, stems) sit beside the lanes, one each: current follows newest there.

**A test is an MP3; a final is a WAV.** The format already says what you meant, so Mixlog never asks. A 320 kbps MP3 is a *test bounce*: small, quick to upload, plays instantly on any phone. A WAV (or AIFF, or FLAC) is what can be the *final*, the file you'd send to a distributor; a test filed as the final asks for its WAV instead. When you ship, Mixlog expects every track's final, and says so quietly if one isn't there yet.

**Released is a stamp, not a folder.** When a release goes out, the exact versions shipped are stamped *Released*, frozen, and always findable. "What did I actually send to Spotify?" has one answer, forever.

**Shipping clears the desk, on the artist's terms.** Moving a release to Releases asks for each track's final and keeps what shipped: the final, the current instrumental, acapella, stems, Canvas and video, the licenses and the artwork. The rest (other masters, every mix) is set aside, not deleted, so Releases shows only what shipped: it waits out a window the artist chooses in Settings (a week, two weeks by default, or a month), during which the release can move back to Upcoming with all of it, and is erased only after. Or the artist keeps everything, and nothing set aside is ever erased. In Releases a slot holds one file with no versions: a wrong final or alternate is replaced, after a confirm that names both files. The move says exactly what will go and when before anything happens. This is the one place Mixlog lets go of bounces, and only because the artist said so.

**Details: one panel, like a distributor's.** The bookkeeping lives in one place per release, laid out the way a distributor's form is, so copying it in or out is a straight read down the page. On the release: UPC. On each track: ISRC, lyrics, and credits (who wrote, produced, performed, mixed and mastered). Most of it only exists *after* release, so every field is optional, empty is normal, and nothing about the music waits on it. Details are text, not files, so they never become a stack.

**Four surfaces:**

| Surface | Purpose | Feels like |
|---|---|---|
| **Drop** | Get the bounce in. One gesture, zero required decisions. | Drag files anywhere. Mixlog reads the filename and suggests the track, kind and version. A suggestion, shown before it's saved, never forced. |
| **Listen** | Hear the right version, anywhere. | A player that keeps going across screens, A/B at the same playhead, notes on the waveform. |
| **Ship** | Gather what a release needs, then keep its books. | Everything the release has, as a quiet fact: present, missing, or doesn't meet the platform's spec. After release, the Details panel. Never a nag, never red. |
| **Show** | The listening room: the released catalogue, opened to anyone, release by release. | A portfolio in Mixlog's own light: the artwork, the story, the part of each song the artist chose, and the way to the whole song on a streaming platform. Nothing is public until the artist says so, and only what shipped can be. |

The public meter is Listen's instrument lent out, not a fifth surface: anyone can drop a file and read it on their own device, and nothing of the artist's is in it.

No dashboards, play counts, or "insights" screens.

---

## 4. How it behaves

- **Never overwrite.** Every upload in Upcoming becomes a new version. Two things replace a file, each stored first and the old one erased only after: artwork (one per release), and a slot in Releases, confirmed in place naming both files. The same file uploaded twice is recognised by its content and named ("already here as Master v3"), never duplicated.
- **Reversible by default.** Moving Current, renaming, reordering and trashing all undo. Trash restores. Moving to Releases undoes for as long as Settings keeps what didn't ship. Permanently deleting a file is the one irreversible act: say what will be gone, and confirm.
- **Honest listening.** What's playing is always named: *Master v4 · MP3 320 kbps* or *Master v5 · WAV 24-bit / 48 kHz*. What plays is exactly the file you uploaded. Mixlog makes no hidden copies and no transcodes of what you play, because your test bounces are already the light ones. The one copy it makes is a **public preview**: the part of a released final you chose to show, named as what it is, never in the final's place. A/B switches at the same playhead with no gap. Louder always sounds better, so level matching is one visible toggle, never a silent adjustment.
- **Failure is neutral.** A missing Canvas is not an error and a release without a date is not late. When something breaks, keep the file, keep the place, and offer one clear next step. An interrupted upload resumes; it never leaves a half-version behind.
- **Direct manipulation first.** Drag a file onto a track to add a version; drag a version onto *Current* to choose it. Every drag has a button or menu alternative and keyboard access.
- **You pick up where you left off.** The playhead, the version and the screen are remembered per device. Coming back after two months asks for nothing.
- **Offline is a choice you can see.** "Keep on this device" is explicit, per track or release. *Saved on this device* and *in the cloud* are different promises, shown differently.
- **Partial structure is fine.** No forced naming scheme, no required metadata, no onboarding. Structure emerges as releases take shape.
- **Sync from the DAW comes later, on the same rules.** First, one-click upload. Later, a small helper on the studio computer watches the export folder and sends each new bounce up as it's made. When it arrives, it goes through the same upload path as a drag and drop: it adds versions, shows the same suggestions, and never deletes, renames or overwrites anything on either side.

---

## 5. How it looks: *Blue Hour*

Opening Mixlog should feel like **walking into a quiet control room after the session**: the city outside the glass in that deep blue just after sunset, the only light coming from the meters and one warm lamp on the desk. It's Cadence's sanctuary moved into a studio. Same glass, mist, and soft moonlit edges, with Apple-like clarity, cozy but precise, and serious enough for real work. Mixlog is a sibling of Cadence's *Twilight Sanctuary*: the same family, a different room.

**The room is also a machine.** Cadence is inspirational; Mixlog is inspirational *and techy*: the control room is full of instruments, and the interface wears them. Meters, scopes, LEDs, channel-strip lettering, patch points, tape counters: these are the **audio-engineering cameos**, and they are the language, not decoration on top of it. Music itself is the second source: rhythm, a playhead passing, a level peaking, a signal locking in. These **musical gimmicks** are what make a screen feel like it belongs to someone who makes sound. This is a deliberate, permanent part of the design language: every new surface asks *which instrument in the room is this?* before it asks what a generic app would do.

**Always:** fantasy · inspirational · techy · futuristic · visually striking · animated · design- and icon-heavy.
**Never:** corporate slop · complex · boring or mundane · visually flat · uninspiring.

Striking is not the same as busy, and techy is not the same as complex: the cameos dress the screen, they never add a decision. A meter can dance; it can't ask you anything.

- **Very Anti-SaaS.** No boxed admin panels, file-manager grids, sterile tables, hard edges, generic shadows, or flat corporate blue. Mixlog's blue is *light in the dark*: a meter glowing, not a button on a white form. Layered night, frosted glass, soft moonlit borders, generous rounding.
- **The waveform is the horizon.** Where Cadence draws a night landscape, Mixlog draws sound. The waveform is the signature shape: the loading scene's skyline, the player's ground, the line every note is pinned to. It is drawn with care, never as a gray bar chart.
- **The artwork lights the room.** A release or track page may take its tint from its own artwork (OKLCH-derived, like Cadence's photo backgrounds), so each release feels like its own room in the same studio. Every derived tint is held to the contrast floors below.
- **The atmosphere survives scale.** Every new surface is another room in the same studio. More features must never make it feel more corporate. Shared spacing, shapes and materials explain what belongs together and what can be acted on.
- **Soft is not vague.** Text and controls stay legible over every background, with enlarged text and visible keyboard focus. Colour, motion and sound never carry meaning alone. Accessibility outranks a visual effect; fix the shared surface rather than removing the atmosphere.
- **Motion is the room breathing.** Two kinds, never confused. *State motion* explains what opened, moved or changed: interruptible, quick, springs from the shared set. *Ambient motion* is the room alive: meters dance while something plays, a pulse travels the scope, a lamp breathes, a playhead light passes a row you point at. Ambient motion is slow, never carries meaning on its own, never blocks or delays anything, and stops entirely when motion is reduced. Flourishes are musical (a level peaking, a trace locking in), never generic: no confetti, no "upload complete!" fanfare, no rewards for finishing.
- **It's the user's room.** Palettes, daylight mode, time-of-day presets, accent intensity (soft · balanced · vivid), density, and motion are personal. Every surface must look right under every combination. *Signal* is the default and the brand.
- **Third-party UI is unfinished until it's re-skinned.** Sign-in screens, players, pickers: keep their familiar interaction and accessibility, change their look to match.

**Delight is certainty, then wonder.** You hear the right version on the first tap, a mistake undoes, and a forgotten track from last year is exactly where you left it. On top of that certainty, the room should be a little enchanting: something glows, something moves to the music, and once in a while a light you didn't expect. Wonder never demands attention and never stands between you and the music.

### The cameos

The working set of instruments the interface borrows. New ones are welcome when they are true to a real studio and earn their place on a real screen.

| Cameo | Where it lives | What it borrows |
|---|---|---|
| **Meter** (EQ bars) | The brand mark; anything that is playing | A channel's level meter: still at rest, dancing while live |
| **Scope** | Empty and not-found states; later, the waveform's loading | An oscilloscope: a trace that draws in, then a pulse of signal travelling it; flat means *no signal* |
| **LED** | The current destination; later, *saved on this device*, *uploading* | A channel's select or arm light |
| **Readout** | Version numbers, formats, timecodes, eyebrows (*Ch 01 · −∞ dB*, *404 · No signal*) | Channel-strip and tape-counter lettering: mono, tracked, uppercase, tabular |
| **Graticule** | Behind every page, faint | A scope's grid |
| **Signal rule** | Under page headers | A level trace lit from its source |
| **Playhead sweep** | Rows you point at | The playhead passing over a clip |

Readouts are still musician words: *Ch 01 · −∞ dB* reads as silence to anyone who has touched a desk. Never a code nobody would say out loud.

### The palette

Cadence's amber *Lantern* becomes Mixlog's blue *Signal*. The lantern doesn't disappear. It shrinks to *Tube*, the one warm light in the room, the colour of a valve glowing behind a VU meter. Feedback colours stay warm on purpose, so a problem never blends into the brand.

| Token | Blue Hour (dark, default) | Daylight Studio (light) | Use |
|---|---|---|---|
| `--accent-primary` **Signal** | `#6cb4ff` | `#1449c2` | The brand: current version, primary action, playhead, focus |
| `--accent-secondary` **Tube** | `#e8b26a` | `#7a4a0c` | The warm counterpoint: the *other* side of an A/B, "Released" stamps |
| `--accent-tertiary` **Haze** | `#aaa8f2` | `#4a44a6` | Quiet differentiation: kinds, tags, secondary waveforms |
| `--color-phantom` **Phantom** | `#ff6bd6` | `#a3127a` | The one unexpected light. Rare by rule (below) |
| `--accent-on-primary` | `#0a1020` | `#ffffff` | Text on a solid Signal fill |
| `--accent-primary-soft` / `-dim` | Signal at 12% / 6% | Signal at 8% / 4% | Washes, selected rows |
| `--accent-glow` / `--accent-surface` | Signal at 18% / 2.5% | Signal at 14% / 2% | Glow behind lit controls; faint room tint |
| `--feedback-success` | `#5dba72` | `#005f29` | Stored, synced |
| `--feedback-error` | `#d97756` | `#a11c10` | Couldn't upload, couldn't play |

**Ground and text:**

| Token | Blue Hour | Daylight Studio |
|---|---|---|
| `void` (panel) | `#060a14` | `#f8f6f3` |
| `deep` (page background) | `#0a1020` | `#f3f0ec` |
| `base` (panel-raised) | `#0e162a` | `#ece8e2` |
| `surface` | `#141e38` | `#e4dfd8` |
| `surface-muted` | `#0c1324` | `#eee9e3` |
| `surface-hover` | `#19253f` | `#ddd7cf` |
| `elevated` | `#1b2848` | `#d8d1c8` |
| `text` | `#e8edf5` | `#1e293b` |
| `text-soft` | `#b8c5d4` | `#475569` |
| `text-muted` | `#8a9ab3` | `#4f5b6e` |
| borders (rest · light · interactive) | white at 10% · 15% · 20% | black at 10% · 8% · 18% |

Blue Hour's ground sits a step deeper and more ink-like than Cadence's navy, so the Signal blue glows instead of dissolving into the room. Daylight Studio keeps Cadence's warm cream, never a cold white, because warmth is what keeps a blue accent from reading as corporate.

**Phantom** is named for +48V phantom power: the one magenta lamp on the desk you didn't expect to be lit. Signal, Tube and Haze are the room; Phantom is the moment. It appears **rarely**, so it stays enchanting: the brand mark's peak, plus at most **one** Phantom moment per screen (the dot at the end of a flat trace, the newest bounce landing, the playhead's spark). It is never a fill, never a control, never a feedback colour, never the only carrier of meaning, and it never follows the active palette. If you're reaching for it twice on one screen, use Signal.

Every accent and text token above is ≥ 4.5:1 on every ground and surface in its mode (checked when this was written; once a palette file exists, a test enforces it, as `accent-palettes.test.ts` does in Cadence). **Wayfinding shades** for each area of the app are OKLCH hue shifts of Signal (toward cyan on one side, indigo on the other), never new hand-picked hexes. Alternate palettes follow Cadence's shape: primary, secondary, tertiary, each with a daylight variant.

### Materials, type, and motion

- **One surface ladder** for both modes: ground → *deck* (the now-playing player, the page's top surface) → shell (headers, side rails) → card (a release, a track's stacks) → item (a version) → row (stacked versions, notes) → control (view pickers, segmented choices) → float (dialogs, menus, popovers, tooltips: see-through glass that takes the colour of what's beneath it). Each step is tuned per mode in one stylesheet, never per component. A specular glass edge marks floating and docked glass.
- **Type:** *Outfit* for display and titles, *Sora* for structure and body, the system mono for readouts. Timecodes, version numbers, sample rates and loudness use tabular figures so they never jitter while playing. No text opacity below 90% on muted text.
- **Shape:** generous rounding (1rem base radius), capsules for controls on phone. Hit targets ≥ 44 × 44px on touch; ≥ 36px only for a fine pointer.
- **Motion tokens** (carried over from Cadence unchanged):

| Token | Value | Use |
|---|---|---|
| ease-out-expo | `cubic-bezier(0.16, 1, 0.3, 1)` | Default ease for state changes |
| ease-out-quart | `cubic-bezier(0.25, 1, 0.5, 1)` | Closing, settling |
| ease-sheet | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets in (280ms) and out (200ms) |
| durations | 150 · 200 · 300 · 450ms | fast · normal · smooth · expressive |
| springs | *snap* 400ms, *glide* 500ms, bounce ≤ 0.15 | Things that move under the finger or settle into place |

  Menus and popovers open with a fast ease-out on the compositor, never a JS spring. On touch, menus grow out of their trigger; with a mouse they pop in from 95%. Press feedback swells slightly on touch and presses in slightly with a mouse. Reduced motion is global, while gestures still track the finger.
- **Shell modes:** *wide* ≥ 1440px · *laptop* ≥ 1120px (or ≥ 768px with a mouse or trackpad) · *tablet* 768–1119px touch-first · *phone* < 768px. Layout reads one shell mode, never raw breakpoints. Bottom sheets are for touch only; a mouse gets a side panel at any width.
- **One meaning, one icon.** The same action keeps its name, icon and outcome on every surface: play, pause, compare (A/B), version stack, current, released, note, upload, keep offline, more options (⋮, one per page), trash. The icon set is chosen with the stack; the rule doesn't wait for it.

*Until Mixlog has a stylesheet, these tables are the source of truth. Once `app.css` exists, it wins, and this section shrinks to a pointer.*

---

## 6. How it speaks

The design language includes the words. Mixlog talks like an engineer friend in the room, not a cloud drive.

- **Musician words, never storage words.**

| Say | Never |
|---|---|
| track, release, single, EP | item, asset, project, collection |
| version, v4, bounce | revision, file object, upload |
| test bounce, final | draft, lossy asset, production file |
| details, credits | metadata, fields |
| current | active, primary, default |
| master, mix, Canvas, artwork | deliverable, media |
| note at 1:12 | comment, annotation |
| keep on this device | download for offline access |

- **Toasts answer one question: "where did it go?"** Anything you can see land in place (a version appears on its stack) gets no toast. A toast is for a failure, something that left the screen (with Undo), or a result out of sight. *"Master v4 is now current. v3 is still in the stack."* Never *"File uploaded successfully!"*
- **Facts, not verdicts.** *"-9.2 LUFS · true peak +0.3 dB"* rather than *"Too loud!"* Missing artwork reads *"No artwork yet"*, never *"Incomplete"*.
- **Say it once.** One name per concept across the whole app; if the button says *Make current*, the toast says *current*, the menu says *current*.

---

## 7. Machines measure, you decide

Mixlog may read a file: duration, format, sample rate, bit depth, loudness, peaks, dimensions, frame rate, whether it fits a platform's spec. It shows what it measured as a quiet fact beside the file.

It **never** alters audio, artwork or video, never "fixes" or normalises a file, never picks the current version for you, and never ranks your mixes. Suggestions (a filename read as *Master v5*) are previewed before they're saved and corrected in one tap. If machine learning ever arrives, it lives under this section's rules: it describes and organises; the ears decide.

---

## 8. Platform & trust

Mixlog builds on proven infrastructure and writes as little security code as possible. Every line of hand-rolled security code is a future vulnerability.

- **Cloudflare, end to end.** The app and API run on **Cloudflare Workers**. Files live in a **private Cloudflare R2** bucket: never public, never listable, reached only through the Worker. Public previews and their artwork live in a second bucket of their own, so nothing that serves the public can reach an original. Everything *about* the files (releases, tracks, versions, notes, details) lives in **Cloudflare D1**, bound directly to the Worker with no connection strings, and restorable to any point in its Time Travel window. Files never go in the database, and the database is never the only record of a file: each R2 object carries its track, kind and version, so the files could be matched back up even if the database were lost. Large files go up in resumable chunks through the Worker, which writes each straight into R2 behind the same Access check as everything else; a 200 MB WAV is never sent whole (Workers cap request bodies well below that), and no signed links or storage keys ever reach the browser.
- **Auth is delegated, never built.** Cloudflare Access (Zero Trust) stands in front of everything private with an identity provider you already use, and one allowed person. The listening room and the public meter are the only things outside it: the room shows only releases the artist made public and reads only the public bucket; the meter's host serves its page and nothing else, reading and storing nothing. Mixlog never stores a password, never mints its own sessions, and still verifies the Access token inside the Worker on every request for your data, so a misconfigured route can't skip the door.
- **One person, no tenancy code.** No users table, no roles, no row-level isolation, because there is no one else to isolate. If sharing ever arrives, it starts as an expiring, revocable listen link or an extra email on the Access policy, never as accounts.
- **Your originals are sacred.** Bit-exact originals are kept and downloadable exactly as uploaded, until you choose otherwise: what didn't ship is erased only after the keep window you set (or never). Anything derived (previews, waveforms, thumbnails) is disposable and rebuildable.
- **Open source is accountability.** Anyone can read how their music is stored. Forking means your own Cloudflare account, your own bucket, your own Access policy. Nothing phones home, and there is no telemetry.

---

## 9. Never build

Play counts for your own drafts · social feeds, follows or comments · counting who listened to the listening room · "engagement" anything · gamified streaks for finishing tracks · auto-mastering or silent "improvements" to your files · locked "pro" features · artificial limits · a homegrown login system · dashboards of your own unfinished songs.

**Those are betrayals.** Mixlog is yours, all of it.

---

*You are not designing a file manager. You are designing the place a song lives while it becomes itself.*
