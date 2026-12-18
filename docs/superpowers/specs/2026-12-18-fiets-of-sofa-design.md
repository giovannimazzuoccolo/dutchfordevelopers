# Fiets of Sofa Design

- **Date:** 2026-12-18
- **Issue:** [#199: feat(games): add Fiets of sofa weather guessing game](https://github.com/giovannimazzuoccolo/dutchfordevelopers/issues/199)
- **Branch:** `feat/199-fiets-of-sofa`
- **Status:** Implemented, revised after owner feedback and code review

## Intent and why

Add a short, friendly Dutch-reading mini-game to the games dashboard. A neighbour, **Daan**, passes by and makes a conversational remark about the weather. The player decides whether the remark describes cycling weather (**Fiets** 🚲) or weather better spent indoors (**Sofa** 🛋️). Each guess is followed by the English translation and a one-line explanation tied to real cycling conditions. The game should be playable in under a minute, work logged out, feel comfortable on a phone, and save a logged-in player's best score through the existing scores flow.

## Goals

- A `/games/fiets-of-sofa` page discoverable from the Games dashboard through the existing seeded `Game` row.
- A 10-sentence round drawn at random from a typed, static dataset of 20 neighbour sentences (10 Fiets, 10 Sofa in the dataset; each round is an unrestricted random mix).
- Immediate advancement after a guess with no Next button. Feedback for the sentence just answered stays visible in a compact "Previous sentence" panel, hidden during the first round.
- Hover glow and a small emoji animation on pointer devices, matching keyboard focus feedback, and a clear pressed state on touch.
- Correct or incorrect feedback announced through `aria-live`, and never conveyed by colour alone.
- A finish overlay with score, last-sentence feedback, a login link when logged out, and best-score saving when logged in.
- Simple copy and presentation: no streak, no decorative emoji headers, and no em dashes in game text.
- Unit and integration tests; `npm test` and `npm run build` pass.

## Non-goals

- No weather API, no live data, no account required to play.
- No audio or text-to-speech. "Spoken" means conversational, neighbourly Dutch tone.
- No English translation shown while the player is guessing.
- No changes to existing games, `GamesSuccess.vue`, or the scores API.
- No shared or generic game framework.
- No merging, deploying, production seeding, or live verification by the implementing agent. Those stay with the owner.

## Anti-goals

- Dictionary phrases or weather-app wording ("Neerslag: 2 mm").
- Gratuitous vulgarity. Mild colloquialisms such as _baggerweer_ are fine.
- Correct or incorrect shown only through green or red colour.
- A login wall, or losing a round because a fast double tap answered twice.
- A layout that jumps between sentences or breaks on narrow screens.
- Decorative emoji spam or streak mechanics.

## Final product decisions

### Page frame

- `SharedContainer` then `UITitle as="h1" orange="Fiets of" blue="Sofa"`.
- Intro paragraph, also used by the Prisma metadata extractor:
  "Play Fiets of Sofa: help Daan decide whether the weather is good for cycling or better spent on the sofa."
- Thin `UIAccordion` instructions: "Read Daan's sentence, then choose 🚲 Fiets or 🛋️ Sofa. Ten sentences per round."
- Stats row: `Sentence: 3 / 10` on the left and `Score: 2` on the right. There is no streak anywhere.

### Sentence and choices

- The sentence sits at the top inside a left-aligned WhatsApp-style speech bubble: rounded top-left corner, soft orange tint, left-aligned text. There is no name tag, wave emoji, or card heading. The sender avatar is passed through the shared `emoji` prop; Fiets of Sofa uses 👨. Every sentence also addresses Daan by name.
- Each new sentence plays the same typing animation as De Detective. Three bouncing dots show for `TYPING_MS` (750 ms) inside the bubble sized to the hidden sentence plus its action row so the layout does not jump. The sentence is available to screen readers during typing, then fades and slides in over 220 ms. Choices are dimmed and ignore input until the text is revealed. `prefers-reduced-motion: reduce` skips dots and reveal animation and marks the sentence ready immediately.
- The bubble's `actions` slot holds a small circular button with FontAwesome `fa6-solid:volume-high`, rendered only while a Dutch voice is loaded. It is hidden and inert while typing, and has the accessible label "Listen to the sentence in Dutch". Clicking it cancels any current speech and calls `speakDutch` from `app/utils/tts.ts`, which picks the best Dutch voice using `pickDutchVoice`: known male Dutch voices first so the man avatar gets a matching voice, then `nl-NL` over other Dutch locales, then any Dutch voice. The utterance uses that voice and its Dutch language and rate 0.85; pitch drops to 0.85 only when the chosen voice is a known female voice. Without a Dutch voice the icon is not shown and `speakDutch` returns `false` without speaking, so it never falls back to an English voice. Speech stops when an answer is chosen, on Try again and on unmount. The page refreshes voices on `voiceschanged`, `onvoiceschanged`, and one 500 ms retry when no Dutch voice is available at mount.
- Two large emoji buttons sit centred beneath it: 🚲 **Fiets** and 🛋️ **Sofa**. They stay side by side down to a 360 px viewport and have large touch targets.
- Accessible names are `Fiets: cycling weather` and `Sofa: stay inside`.
- Hover on pointer devices shows an orange glow, slight lift and a short wiggle on the emoji. `:focus-visible` gets the same glow and motion plus a visible outline. `:active` gives a pressed scale. `prefers-reduced-motion: reduce` removes transforms and keyframes but keeps the glow and focus indicator.

### Previous sentence panel

- Hidden during the first round. There is no placeholder panel.
- After the first guess, the panel appears below the choices and shows:
  - verdict with icon and words (`✓ Correct` or `✗ Not quite`);
  - what was picked, plus the correct answer when wrong
    ("You picked 🚲 Fiets; the answer was 🛋️ Sofa.");
  - the English translation of the previous sentence;
  - the one-line cycling explanation.
- A persistent empty `aria-live="polite"` wrapper around the panel area lets screen readers announce the first guess as well as later updates. `PreviousSentence` disables its own live region when embedded in that wrapper.
- The 10th sentence's feedback is shown inside the end overlay as "Last sentence", using the same presentational component with live announcements off.

### Round flow

- On page setup, a Nuxt `useState` entry holds a random round of 10 sentences built by shuffling a copy of all 20 and taking the first 10. Using `useState` keeps the server-picked deck during hydration and avoids a hydration mismatch.
- State: round, current index, score, results, finished flag, short input lock, plus best-score lookup and saving state.
- On choosing Fiets or Sofa:
  1. Ignore input when finished or locked.
  2. Record the guess and correctness, increment score when correct, and advance the index.
  3. The next sentence appears immediately and the previous sentence fills the feedback panel.
  4. A 300 ms input lock prevents a double click or double tap from consuming the next sentence. Buttons are not disabled by the lock, so keyboard focus stays on the choice.
  5. After the 10th answer, open the end overlay.
- A round token invalidates stale async lookup or save responses after Try again.

### End overlay

- Fixed, full-viewport dimmed overlay with a dark card, `role="dialog"`, `aria-modal="true"`, a labelled heading, `tabindex="-1"`, and initial focus moved to the dialog.
- Heading: `Gefeliciteerd` with no decorative emojis.
- Summary: "You got 7 out of 10 right." There is no best streak line.
- Last sentence feedback block labelled "Last sentence".
- No emoji trail, no description paragraph, and no Copy result button or copy status.
- Logged out: "Log in to save your score!" link and Try again as the only button. No scores request is made.
- Logged in, best-score lookup states:
  - `loading`: Save is hidden and a note says "Checking your best score…".
  - `ready`: shows "Your best score is N out of 10." or "No saved score yet." Save appears only when the score is positive, strictly greater than the previous best, not already saved and not currently saving.
  - `error`: because a failed lookup also resolves to `[]`, the page checks the store request status. On failure Save is not offered, and "Couldn't check your best score." appears with a Retry action.
- While a save is in flight the Save button shows "Saving…" and is disabled. A Save click is also guarded in page logic, so a rapid double click sends only one POST. If Try again happens while a save or lookup is pending, its result is ignored.
- Try again starts a fresh round without reloading, clears all round, feedback, lookup and saving state, then moves keyboard focus to the first choice button.

### Persistence

Use the existing `useScores` store and `/api/scores` endpoints with `gameRoute = "games/fiets-of-sofa"`.

- The persisted value is the number of correct answers out of 10, stored as a numeric score. This is the "Best score" shown on the dashboard card.
- On finishing a logged-in round, fetch the player's rows for this game, pick the highest numeric score and remember that row's id.
- Save updates that existing row when present, otherwise creates one. This keeps one row per player and game.
- Saving is only available for a strictly better score. A 0/10 round is not saved.
- Logged-out players can play full rounds. Nothing is sent to the scores API.
- No streak or best streak is tracked or displayed.

## Dataset rules

- File: `app/data/fietsOfSofa.ts`, exactly 20 typed entries: 10 `answer: "fiets"` and 10 `answer: "sofa"`.
- Shape: `{ dutchSentence, translation, answer: "fiets" | "sofa", explanation }`.
- Every sentence addresses Daan naturally in warm, conversational Dutch. No dictionary phrases or weather-app wording.
- Seed 12 sentences from issue #199 with Tom replaced by Daan. Add 8 more (4 Fiets, 4 Sofa) covering dry and wet conditions, drizzle, passing showers, persistent rain, wind and calm, temperature, sunshine, ice, slippery paths and thunderstorms. Tricky Fiets cases explain why they are still bikeable.
- Translations are natural English without emoji prefixes. Explanations are one concise English sentence or two short clauses naming the cycling condition.
- No em dashes or en dashes in dataset text, UI copy, accessible names, SEO description or the README line.
- Wording and translations are AI-drafted and must be reviewed by the owner before merge.

## Approaches considered

1. **Page-specific components and pure logic (chosen).** Thin page, typed data, pure helpers, and dedicated components for the choice button, previous-sentence panel and end screen. Existing games stay untouched, and logic and UI are independently testable.
2. **Single inline page.** Fewest files, but a large page with animation, feedback and end-screen copy tangled together, and it would require touching shared `GamesSuccess`.
3. **Shared round-game framework.** A larger refactor of existing games with no user-facing payoff for this issue.

## Technical design

### Files

New:

- `app/pages/games/fiets-of-sofa.vue`: page frame, round state, input lock, live region, focus return, score lookup and saving, SEO meta.
- `app/data/fietsOfSofa.ts`: `FietsOfSofaAnswer`, `FietsOfSofaSentence`, `fietsOfSofaSentences`.
- `app/utils/fietsOfSofa.ts`: `ROUND_SIZE`, `INPUT_LOCK_MS`, `TYPING_MS`, `CHOICE_EMOJI`, `CHOICE_LABEL`, `BestLookupStatus`, `buildRound`, `isCorrect`.
- `app/components/Games/SpeechBubble.vue`: shared speech bubble for De Detective and Fiets of Sofa. Optional avatar emoji, speaker/detective tone, fit-content or full width, base or large text, typing dots, reveal animation, `actions` slot and a `ready` event.
- `app/components/Games/FietsOfSofa/ChoiceButton.vue`: emoji button with hover, focus and pressed feedback.
- `app/components/Games/FietsOfSofa/PreviousSentence.vue`: feedback panel.
- `app/components/Games/FietsOfSofa/EndScreen.vue`: finish overlay, last-sentence feedback, save and retry states.
- Tests alongside the components, data, utilities and page.

Modified:

- `app/utils/seo.ts`: add `seoDescriptions["fiets-of-sofa"]`.
- `prisma/seed-games.ts` and `prisma/seed-games.cjs`: icon default `fa6-solid:bicycle`.
- `prisma/__tests__/games-meta.test.ts`: metadata case for the new page.
- `README.md`: game modules entry.

### Interfaces

- `buildRound(sentences, size = 10, random = Math.random)`: shuffles a copy with Fisher-Yates and returns the first `size` entries.
- `isCorrect(sentence, guess)`: compares `sentence.answer` with `guess`.
- `PreviousSentence.vue` props: `sentence`, `guess`, `correct`, optional `label` (default "Previous sentence") and `live` (default true). Root has `data-testid="previous-sentence"`.
- `EndScreen.vue` props: score, total, lastSentence, lastGuess, lastCorrect, isLoggedIn, bestStatus, pastScore, hasPastScore, saved, saving. Emits `save`, `retryBest`, `tryAgain`.
- `ChoiceButton.vue` prop `answer`, emits `select`.
- `SpeechBubble.vue` props: optional `emoji`, `text`, optional `translation`, `tone` (`detective` by default, `speaker` for the orange tint used by Fiets of Sofa), optional `typingMs` (default 0), `size` (`base` or `large`) and `fitContent` (max 85% width). Emits `ready`, exposes an `actions` slot after the text and renders the text paragraph with `data-testid="speech-bubble-text"`. De Detective keeps its avatar and full-width bubble; Fiets of Sofa passes `emoji="👨"`, `tone="speaker"`, `fit-content`, `size="large"`, and `data-testid="sentence-card"` on the root.
- `app/utils/tts.ts`: adds `pickDutchVoice(voices)` and `speakDutch(text, voices?)`. `pickDutchVoice` ranks Dutch voices with known male voice names (such as Xander and Maarten) above neutral voices and known female voices (such as Ellen, Colette and Fenna), then prefers `nl-NL` over other Dutch locales; it returns `null` when no Dutch voice exists. `speakDutch` requires a Dutch voice from `pickDutchVoice`; without one it returns `false` and does not cancel or speak, so English fallback is impossible. With one it sets `voice` and `lang` from that Dutch voice, uses rate 0.85, lowers pitch to 0.85 only when the selected voice is a known female voice, cancels current speech and speaks.
- `TYPING_MS = 750` matches the Detective bubble typing duration.

### Styling and hydration

- Use existing Tailwind theme tokens and dark-mode surfaces.
- `ChoiceButton` hover styles sit inside `@media (hover: hover)`. Reduced-motion rules remove transforms and keyframes while keeping glow and focus styles.
- The round deck is created through `useState("fiets-of-sofa-round", ...)` so server and client render the same sentence. A seeded-state test pins this behavior.

## Accessibility, responsiveness and motion

- Choice buttons are native buttons with visible focus rings, meaningful accessible names and large touch targets.
- Focus remains on the choice after a guess. Focus returns to the first choice after Try again.
- The persistent live region announces feedback from the first guess onward.
- Verdicts use icons and words, not colour alone.
- The end overlay uses dialog semantics and moves focus into the dialog on mount.
- Mobile-first: choices stay side by side at 360 px, the page has no horizontal scroll, and the overlay scrolls if the viewport is short.
- Reduced motion is respected.

## Testing and verification

- Dataset tests: 20 entries, 10 Fiets and 10 Sofa, fields populated, every sentence addresses Daan, no Tom, unique text, no em or en dashes.
- Helper tests: buildRound length, uniqueness, subset, no mutation, deterministic RNG, no forced 5/5 split; isCorrect; choice emojis.
- Component tests: shared SpeechBubble avatar, translation, optional avatar styling, actions slot inert while typing, typing dots, delayed reveal and ready event, reduced-motion skip and zero typing duration; ChoiceButton labels and emitted answers; PreviousSentence correct, incorrect, custom label and live toggle; EndScreen dialog semantics and focus, last-sentence feedback, absence of trail, description and copy controls, single Try again button when logged out, Save visibility including the saving state, lookup loading, error, Retry and ready states.
- TTS tests: `pickDutchVoice` returns `null` with no Dutch voices; `speakDutch` prefers `nl-NL` among neutral voices, prefers a male Dutch voice such as Xander over a female Dutch voice such as Ellen, ranks a male Dutch voice above a female `nl-NL` voice, lowers pitch when only a female voice is available, falls back to any Dutch voice, reads `getVoices` when no list is passed, returns `false` without cancelling or speaking when no Dutch voice exists, and no-ops without `speechSynthesis`.
- Page tests: hydration reuses server-seeded round; sentence typing gates choices until revealed; sender man avatar prop and audio button speaking the current Dutch sentence; audio button hidden while only English voices are loaded and shown after Dutch voices arrive via `voiceschanged`; logged-out full round with delayed Previous sentence panel and 10th feedback in the overlay; input lock; focus return and reset on Try again; single POST on double-click Save with pending save ignored after Try again; logged-in loading to ready update of an existing row; lookup failure to Retry to new row creation.
- Verified: `npm test` (18 files, 74 tests) and `npm run build` pass.
- Manual browser checks: 375 px mobile layout and overflow, typing dots and reveal state, sender avatar and audio button layout, the FontAwesome icon rendering, clicking audio sends an utterance with `lang` and voice `nl-NL`, bubble and choice layout, hover glow and wiggle, keyboard focus and Enter, rapid double click lock, reduced-motion behavior, end overlay fit, last-sentence feedback, no hydration console errors, and the game card present on the dashboard after seeding the local database.
- Manual logged-in saving and production seeding were not possible in this local environment. They are covered by integration tests and left to the owner.

## Handoff and owner review

- List all 20 Dutch sentences in the PR for native-speaker review.
- Open a PR linked to and closing #199 with screenshots and verification notes.
- After merge, run the games seed against production if needed and verify the live game.

## Deferred minor items from review

- Full modal focus trap or inert background inside the end overlay.
- Native-speaker review of Dutch wording and translations.
