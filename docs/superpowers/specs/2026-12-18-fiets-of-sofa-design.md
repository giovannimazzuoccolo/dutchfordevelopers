# Fiets of Sofa — Design

- **Date:** 2026-12-18
- **Issue:** [#199 — feat(games): add Fiets of sofa weather guessing game](https://github.com/giovannimazzuoccolo/dutchfordevelopers/issues/199)
- **Branch:** `feat/199-fiets-of-sofa`
- **Status:** Proposed (awaiting owner approval)

## Intent and why

Add a short, friendly Dutch-reading mini-game that fits the existing games
dashboard. A neighbour, **Daan**, passes by and makes a conversational remark
about the weather. The player decides whether the remark describes cycling
weather (**Fiets** 🚲) or weather better spent indoors (**Sofa** 🛋️). Each guess
is followed by the English translation and a one-line explanation tied to real
cycling conditions. The game should be playable in under a minute, work
logged-out, be comfortable on a phone, and save a logged-in player's best score
through the existing scores flow.

## Goals

- A new `/games/fiets-of-sofa` page, discoverable from the Games dashboard
  through the existing seeded `Game` row.
- A 10-sentence round drawn at random from a typed, static dataset of 20
  neighbourhood sentences (10 Fiets, 10 Sofa dataset balance; each round is an
  unrestricted random mix).
- Immediate advancement after a guess (no Next button), with feedback for the
  sentence just answered kept in a compact **Previous sentence** panel.
- Hover glow and a small emoji animation on pointer devices, equivalent focus
  feedback for keyboard users, and a clear pressed state on touch.
- Correct/incorrect feedback announced via `aria-live` and never conveyed by
  colour alone.
- A finish overlay with score, best streak, a copyable emoji result, a login
  CTA when logged out, and best-score saving when logged in.
- Unit and integration tests; `npm test` and `npm run build` pass.

## Non-goals

- No weather API, no live data, no account required to play.
- No audio or text-to-speech playback. "Spoken" means conversational,
  neighbourly Dutch tone.
- No English translation shown while the player is guessing.
- No changes to existing games, `GamesSuccess.vue`, or the scores API.
- No shared/generic game framework.
- No merging, deploying, production seeding, or live-site verification by the
  implementing agent; those stay with the owner.

## Anti-goals

- A dictionary-phrase quiz or weather-app wording ("Neerslag: 2 mm").
- Gratuitous vulgarity; mild colloquialisms such as _baggerweer_ are fine.
- Correct/incorrect shown only through green/red colour.
- A login wall, or losing a round because a fast double tap answered twice.
- A layout that jumps wildly between sentences or breaks on narrow screens.

## Constraints and decisions from the conversation

- Sentence is **on top**; the two large emoji choices are **centred below it**.
- The current sentence stays **Dutch-only**; there is no translation before the
  guess. No TTS.
- The neighbour is called **Daan** in every sentence (replaces "Tom" from the
  issue seed list).
- After a guess, the **next sentence appears immediately**.
- Feedback lives in a small text area labelled **"Previous sentence"** and
  contains: verdict (correct/incorrect), English translation, and cycling
  explanation. There is no Next button.
- Hovering a choice shows a **glow and a small animation**.
- Each round is a **random mix** of 10 sentences from the full dataset; the
  game does not force 5 Fiets and 5 Sofa per round.
- Build approach chosen: **page-specific components + pure logic**, leaving
  existing games untouched.
- Dataset entry shape is exactly
  `{ dutchSentence, translation, answer: "fiets" | "sofa", explanation }`.
- Explanations are written in English (the learner-facing language, alongside
  the translation).
- Dataset wording/translations are AI-drafted and must be reviewed by the owner
  before merge; the PR will call this out.

## Product design

### Page frame

The page follows the other games: `SharedContainer` → `UITitle as="h1"
orange="Fiets of" blue="Sofa"` → intro paragraph → thin `UIAccordion`
("Instructions") → stats row → play area.

- Intro paragraph (also extracted by `prisma/seed-games.ts` for the dashboard):
  "Play Fiets of Sofa: help Daan decide whether the weather is good for
  cycling or better spent on the sofa." It must be the first `<p>` with
  `my-4` in its class so the existing metadata extractor finds it.
- Instructions: "Read Daan's sentence, then choose 🚲 Fiets or 🛋️ Sofa. Ten
  sentences per round."
- Stats row: left `Sentence: 3 / 10`; right `Score: 2 · Streak: 1`. On narrow
  screens the row may wrap. Score is correct answers so far; streak is
  consecutive correct answers (resets to 0 on a wrong guess); best streak is
  tracked separately for the end screen.

### Play area

1. **Neighbour sentence** — a large, centred, speech-bubble-style card at the top
   with a small "Daan" name tag (or equivalent visual cue) and the Dutch sentence
   in large readable type. Reserve enough minimum height that the choices do not
   jump when sentences wrap differently on mobile.
2. **Two choice buttons** — 🚲 **Fiets** and 🛋️ **Sofa**, side by side, centred,
   always fitting on a 360 px viewport without wrapping or horizontal scroll.
   Each is a real `<button type="button">` with a large emoji, a visible text
   label, a generous touch target (at least ~128 px square on mobile), and an
   accessible name that adds meaning (`Fiets — cycling weather`,
   `Sofa — stay inside`).
3. **Previous sentence panel** — compact card below the choices, max width
   ~36rem. Before the first guess it shows the label "Previous sentence" and
   muted placeholder text ("Your translation and explanation will appear here
   after your first guess."). After a guess it shows:
   - verdict row with an icon **and** words: `✓ Correct` or `✗ Not quite`;
   - a short line stating what was picked and, if wrong, the correct answer
     (e.g. "You picked 🚲 Fiets; the answer was 🛋️ Sofa.");
   - the English translation of the previous sentence;
   - the one-line explanation.

   The verdict, translation, and explanation update inside an
   `aria-live="polite"` region so screen readers announce each result. The
   panel always refers to the most recently answered sentence.

### Round and state flow

- On page setup, build a round of 10 by shuffling a copy of the 20-sentence
  dataset and taking the first 10, so each sentence can appear at most once per
  round and the Fiets/Sofa mix is random rather than forced. Starting with a
  fresh order each round and each Try again is expected.
- Page state: round, current index (0–9), score, streak, best streak, results
  (one `{ guess, correct }` per answered sentence), finished flag, and a short
  input lock.
- On choosing Fiets/Sofa:
  1. Ignore the input if the round is finished or the short input lock is
     active.
  2. Record the guess and correctness, update score/streak/best streak.
  3. Advance immediately: the next sentence replaces the current one and the
     just-answered sentence becomes the "Previous sentence" panel content.
  4. Apply a ~300 ms input lock so a double-click/double-tap cannot consume the
     next sentence. Buttons are not left permanently disabled; keyboard focus
     stays on the pressed button. The lock is cleared on unmount.
  5. After the 10th answer, open the end screen instead of showing an 11th
     sentence.
- Try again resets the round and all per-round state without reloading the page.

### End screen

A dedicated overlay (same visual language as `GamesSuccess`/Detective: fixed,
full-viewport, dimmed backdrop, dark card, `role="dialog"`,
`aria-modal="true"`, labelled heading, initial focus moved into the dialog):

- Heading: `🎉 Gefeliciteerd 🎉`
- Summary: "You got 7 out of 10 right." and "Best streak: 4".
- **Last sentence feedback**, so the 10th guess is not swallowed by the overlay:
  the same verdict, translation, and explanation block as the Previous
  sentence panel, labelled "Last sentence" (reuse `PreviousSentence.vue`
  through a label prop; this static copy inside the dialog is not a second
  live region).
- The emoji trail of the player's 10 choices, e.g. `🚲🛋️🚲🚲…`.
- **Copy result** button. Exact copied text:

  ```text
  Fiets of Sofa
  🚲🛋️🚲🚲🛋️🚲🛋️🚲🚲🛋️
  7/10 correct · best streak 4
  ```

  On success the button/status announces "Copied!" via an `aria-live` status
  for ~2 seconds. If clipboard access fails, it does not claim success; the
  result text remains visible and selectable.
- Logged out: description and "Log in to save your score!" link (matching other
  games), plus Try again and Copy result. No scores request is made.
- Logged in: best-score lookup has explicit states:
  - **loading** — Save is hidden and a small "Checking your best score…" note
    is shown;
  - **ready** — shows the previous best score (or that there is none yet).
    **Save** appears only when the round score is strictly greater than the
    previous best and greater than 0, and has not been saved this round. After
    a successful save it is replaced by "Saved!"; on failure Save remains
    available and the store's existing error toast handles messaging;
  - **error** — because the scores request resolves to `[]` on failure, the
    page must distinguish a failed lookup from a genuine empty result using
    the store's request status. On failure Save is **not** offered (preventing
    a worse score being written as a new row), and a short "Couldn't check your
    best score." note with a **Retry** action re-runs the lookup.
- **Try again** closes the overlay and starts a fresh round. The previous-best
  lookup status resets for the new round.

### Persistence

Reuse the existing `useScores` store and `/api/scores` endpoints with
`gameRoute = "games/fiets-of-sofa"`.

- The persisted value is the number of correct answers out of 10 (0–10), as a
  numeric score. This is the "Best score" shown on the dashboard card. Best
  streak is shown in-game/end screen only.
- When a logged-in round finishes, fetch the player's rows for this game. Take
  the highest numeric score as the previous best and remember that row's id.
- On Save, update that existing row (pass its id to `saveScore`) or create one
  if none exists. This keeps one row per player/game and avoids the ordering
  ambiguity that duplicate rows would create for the dashboard's
  "Best score" lookup.
- Saving is only available for a strictly better score, so an existing best is
  never overwritten by a worse one. A 0/10 first round is not saved.
- Logged-out players can play full rounds and copy results; nothing is sent to
  the scores API.

## Dataset rules

- File: `app/data/fietsOfSofa.ts`, exporting a typed array of exactly 20
  entries: 10 with `answer: "fiets"` and 10 with `answer: "sofa"`.
- Every Dutch sentence addresses Daan naturally and sounds like a neighbour
  passing by: greetings, small talk, "hè?", "zeg", contractions and spoken
  forms. No standalone phrases, no weather-app wording.
- Seed 12 sentences from issue #199 with Tom replaced by Daan and translations
  adjusted accordingly.
- Add 8 new sentences (4 Fiets, 4 Sofa) using the same tone. Cover a spread of
  real cycling factors: dry/wet, drizzle, passing showers, persistent rain,
  wind/calm, gusts, temperature, sunshine, ice, slippery paths, visibility, and
  thunderstorms. Tricky Fiets cases (light drizzle, a shower that is passing)
  stay Fiets and their explanation says why.
- `translation`: natural English, no emoji prefix.
- `explanation`: one concise English sentence/two short clauses naming the
  cycling condition that decides the answer.
- No "Tom" left in the data; no gratuitous vulgarity.

## Approaches considered

1. **Page-specific components + pure logic (chosen).** Thin page, typed data,
   pure utils for round/streak/result formatting, and dedicated components for
   the choice button, previous-sentence panel, and end screen. Existing games
   and shared components stay untouched; logic and UI are independently
   testable. Trade-off: a few more small files than an inline page.
2. **Single inline page.** Fastest to write, but a large page with animation,
   feedback, and end-screen copy tangled together; extending shared
   `GamesSuccess` would add regression risk for other games.
3. **Shared round-game framework.** Extracting a reusable shell and migrating
   existing games is a much larger refactor with no user-facing payoff for
   this issue.

## Technical design

### Files

**New**

- `app/pages/games/fiets-of-sofa.vue` — page frame, round state, input lock,
  score saving orchestration.
- `app/data/fietsOfSofa.ts` — `FietsOfSofaAnswer`, `FietsOfSofaSentence`,
  `fietsOfSofaSentences`.
- `app/utils/fietsOfSofa.ts` — pure game helpers and option constants.
- `app/components/Games/FietsOfSofa/ChoiceButton.vue` — emoji button with
  hover/focus glow and motion; emits `select`.
- `app/components/Games/FietsOfSofa/PreviousSentence.vue` — feedback panel and
  live region.
- `app/components/Games/FietsOfSofa/EndScreen.vue` — finish overlay, copyable
  result, save/login/try-again actions.
- Tests alongside the above (see Testing).

**Modified**

- `app/utils/seo.ts` — add `seoDescriptions["fiets-of-sofa"]`.
- `prisma/seed-games.ts` — add `"fiets-of-sofa": "fa6-solid:bicycle"` to
  `iconDefaults`.
- `prisma/seed-games.cjs` — same icon default for parity.
- `prisma/__tests__/games-meta.test.ts` — add the new page's expected name and
  description.
- `README.md` — add Fiets of Sofa to the Game Modules list (small doc update).

### Data and pure helpers

```ts
export type FietsOfSofaAnswer = "fiets" | "sofa";

export interface FietsOfSofaSentence {
  dutchSentence: string;
  translation: string;
  answer: FietsOfSofaAnswer;
  explanation: string;
}

export const fietsOfSofaSentences: FietsOfSofaSentence[];
```

`app/utils/fietsOfSofa.ts`:

- `ROUND_SIZE = 10`
- `CHOICE_EMOJI: Record<FietsOfSofaAnswer, string>` → `{ fiets: "🚲", sofa: "🛋️" }`
- `CHOICE_LABEL: Record<FietsOfSofaAnswer, string>` → `{ fiets: "Fiets", sofa: "Sofa" }`
- `buildRound(sentences, size = ROUND_SIZE, random = Math.random)` — returns
  a shuffled sample of `size` unique entries from `sentences` without mutating
  the input, using a Fisher–Yates shuffle driven by `random` (shuffle a copy,
  then slice to `size`). Default behaviour is random; tests inject a seeded
  generator.
- `isCorrect(sentence, guess)` — compares `sentence.answer` with `guess`.
- `nextStreak(streak, correct)` — `streak + 1` or `0`.
- `formatShareText(guesses, score, bestStreak)` — returns the exact multi-line
  clipboard text with the choice emoji trail.

### State ownership

- `fiets-of-sofa.vue` owns the round and score state; child components are
  presentational and communicate through props/emits.
- `PreviousSentence.vue` receives the previous sentence plus the guess/correct
  flags; it owns no game state.
- `EndScreen.vue` receives score, total, best streak, last-sentence feedback,
  guesses/result trail, share text, login state, best-lookup state, previous
  best, and `saved`; it emits `save`, `retryBest`, `tryAgain`.
  Copy-to-clipboard behaviour lives in the end screen.
- On finish, the overlay opens immediately. If logged in, the page loads
  previous best via `getScoreByGameAndCurrentUser("games/fiets-of-sofa")`,
  maps that call to `loading | ready | error | not-needed` for the end screen,
  and calls `saveScore("games/fiets-of-sofa", score, existingScoreId?)` only in
  the `ready` state. Save state is confirmed from the store's request status
  after the awaited call.
- No edits to `useScores`, `/api/scores`, `GamesSuccess.vue`, or
  `GamesList` are needed.

### Styling and motion

- Use the existing Tailwind theme tokens (`main-orange`, `main-blue`,
  `main-blue-light`, `main-orange-light`) and the existing white/slate dark
  mode surfaces from the games list/detective components.
- `ChoiceButton` hover/focus glow and animation are scoped to the component:
  - glow via orange ring/shadow (plus subtle brand-coloured background tint);
  - small lift/scale plus a short wiggle/pop keyframe on the emoji;
  - hover effects wrapped in `@media (hover: hover)` so touch devices do not
    get stuck hover states; `:active` gives a pressed scale/glow;
  - `:focus-visible` gets a clear ring and the same glow/motion as hover;
  - `@media (prefers-reduced-motion: reduce)` disables transforms/keyframes
    while keeping the glow/focus indicator.
- No global CSS changes are required unless a shared keyframe proves cleaner;
  the default is component-scoped CSS.

### Dashboard, SEO, and seed

- `useSeoMeta(seoFor("fiets-of-sofa", "Fiets of Sofa"))`.
- Seeded name is extracted from `UITitle` (`Fiets of Sofa`), description from
  the intro `<p>`.
- `prisma/seed-games.ts` auto-discovers `app/pages/games/fiets-of-sofa.vue`.
  The owner must run `npm run seed:games` against the production database as
  part of deployment/handoff for the card to appear live.
- `GameCard` is unchanged; it will show `Best score N` once a score is saved.

## Accessibility, responsiveness, motion

- Choice buttons are native buttons, reachable and activatable by keyboard,
  with visible `:focus-visible` rings and meaningful accessible names.
- Keyboard focus stays on the choice button after a guess so repeated Enter/Space
  plays the next sentence; the input lock prevents accidental double activation.
- Verdict uses `✓`/`✗` icons and text, not colour alone, in the previous panel
  and end-screen summary/trail text.
- Previous-sentence feedback updates inside `aria-live="polite"`.
- Copy status uses a polite live region; it only announces success when the
  clipboard write resolves.
- End overlay has dialog semantics and moves initial focus into the dialog.
- Mobile-first: choices remain side by side down to 360 px; sentence text scales
  down on small screens; touch targets are large; no horizontal scroll; overlay
  content scrolls if the viewport is short.
- Reduced motion is respected for animations.

## Testing and verification

**Automated**

- Data tests: exactly 20 entries; 10 Fiets / 10 Sofa; non-empty fields; every
  Dutch sentence includes "Daan"; no "Tom"; unique Dutch sentences.
- Utility tests: `buildRound` returns 10 unique sentences that are all members
  of the input, deterministic under a seeded RNG, does not mutate its input,
  and does not force a fixed answer split; `isCorrect`; `nextStreak`; exact
  `formatShareText` output.
- Component tests: `ChoiceButton` emits the chosen answer, renders emoji/label
  and accessible name; `PreviousSentence` renders correct and incorrect verdict
  with icon + wording, translation, explanation, custom label, and live region;
  `EndScreen` displays score/streak/trail and last-sentence feedback, copies
  the exact share text, handles clipboard failure, covers the best-score
  loading/error/ready states (Save hidden while loading or failed, Retry emits),
  and renders the logged-out login CTA.
- Page integration tests: a full 10-answer round updates score/streak/previous
  panel, opens the end screen with the 10th sentence's feedback, shows the
  login CTA when logged out, loads the previous best and saves via `/api/scores`
  when logged in (update existing row id and create when none), does not offer
  Save while the lookup is pending or failed and recovers after Retry, and
  ignores a rapid second activation during the input lock. Try again resets
  state.
- `prisma/__tests__/games-meta.test.ts` covers the new page metadata.
- `npm test` and `npm run build` pass.

**Manual checks (before PR)**

- Logged-out full round; verify feedback, copy result, Try again.
- Logged-in full round; verify previous best text, Save, dashboard "Best score"
  after seeding/using local DB, and that a worse second round does not offer
  Save.
- Mobile viewport (e.g. 375 px) and desktop; hover glow + animation on desktop,
  pressed state on touch emulation, keyboard-only play, reduced-motion mode.
- Screenshots of start screen, feedback state, and end screen for the PR.

## Handoff and owner review

- Draft Dutch wording/translations/explanations for all 20 sentences will be
  listed in the PR for the owner's native-speaker review.
- Open a PR linked to and closing #199, with screenshots and manual-check notes.
- After merge: owner runs the games seed against production (if the dashboard
  card is not already present via deploy pipeline) and verifies the live game.

## Left to the builder

- Exact wording of the 8 new sentences and small UI copy within the rules above.
- Extra visual polish (spacing, exact glow strength/keyframes) consistent with
  the existing games.
- Test helper details (seeded RNG, fetch/clipboard stubs) and component
  decomposition details within the stated file boundaries.
