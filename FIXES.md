# Fixes

Problems found in the audit of `954fe36`, fixed one at a time.

## Git rules

1. `main` changes only when the team approves a merge.
2. Each fix has its own branch from `main`: `fix/<name>`.
3. Commit the failing test first, then the fix.
4. Before each fix commit, `npx tsc --noEmit`, `npx eslint .` and `npx jest` must pass.
5. Merge a finished fix into `fixes` with `--no-ff`, then run the checks again.
6. Stage files by name. Never commit `.env`. Do not push without approval.
7. A contract change or a new package needs approval first.

## Status

| # | Fix | Branch | Status |
|---|---|---|---|
| 4 | Tapping the mic keeps the child's word | `fix/mic-tap` | Merged into `fixes`; phone check open |
| 3 | A returning parent on a new phone goes to Home | `fix/new-phone-sign-in` | Merged into `fixes`; phone check open |
| 1 | Privacy text matches what the app does | `fix/privacy-text` | Merged into `fixes`; phone check open |
| U1 | The parental gate cannot be guessed | `fix/gate-guess` | Merged into `fixes`; visual check open |
| U2, U3 | Reward and Me fit on a short screen | `fix/short-screens` | Merged into `fixes`; visual check open |
| U4 | Content scrolls above the main button | `fix/large-text` | Merged into `fixes`; visual check open |
| 5 | Sync never loses a child or progress | `fix/sync-loss` | Not started |
| 2 | EAS `preview` build has its settings | `fix/eas-preview` | Needs Supabase values |

## Fixed

### 4. Tapping the mic threw the child's word away
- **Found:** `stt.stop()` aborted the recogniser, which gives no result. The word counted as silence, and two of those opened Calm mode on the autism and both tracks.
- **Also found:** a stop during the first language lookup did not stop the mic from opening, and `listen()` never ended if the recogniser sent no `end` event.
- **Fix:** `stop()` asks for the final result and aborts after 3 s. It cancels a start that is still waiting.
- **Side effect:** on a slow phone, Calm mode can open up to 3 s later.
- **Files:** `src/services/speech/stt.ts`. **Tests:** `__tests__/sttService.test.ts`. **Commit:** `e70d892`.

### 3. A returning parent on a new phone was sent to onboarding
- **Found:** two loads run after sign-in. The second did not wait for the first download and returned no children. The download timer was also shared by all parents.
- **Fix:** every `list()` waits for the running download, and each parent has their own timer.
- **Files:** `src/services/supabase/childRepo.ts`. **Tests:** `__tests__/services.test.ts`. **Commit:** `591717b`.

### 1. The privacy text was not accurate
- **Found:** the text said the voice never leaves the phone and only scores are saved. Online recognition sends the voice, and the app also saves the child's name, animal, age group, practice type, interests and settings.
- **Fix:** corrected the onboarding text, the account text and the microphone prompt.
- **Files:** `src/features/onboarding/strings.ts`, `src/features/parent/strings.ts`, `src/features/parent/index.ts`, `app/(parent)/account.tsx`, `app.json`. **Tests:** `__tests__/privacy.test.ts`. **Commit:** `7213507`.

## Open

### 5. Sync can lose children and progress
- **Found:** every server error with a code counts as permanent (`remote.ts:16-20`). The upload is dropped on try 3 (`queue.ts:50-56`) and the app never reads the dropped list.
- **Then:** the next download removes the child from the phone or sets progress back. Reproduced with `PGRST303`, `57014` and `42501`.
- **Also:** the queue has no owner (`keys.ts:10`), so two parents on one phone block each other and uploads are lost.
- **Plan:** store the owner with each upload, retry temporary and permission errors, replay dropped uploads once, and never remove a child that was not uploaded.

### 2. The EAS `preview` build has no settings
- **Found:** `eas.json` sets no `EXPO_PUBLIC_*` value for `preview`, and `app.json` has no EAS project id. Without values the app stops at start with "Supabase is not configured".
- **Plan:** link the project and set the values in EAS. Needs the Supabase values.

## UI findings

Checked on 2026-12-22 in a web copy of the app with mock data, by real clicks. Sizes: 360×640 and 412×915, at normal text and at 1.3× text with Reduce Motion. Screenshots are in `audit/ui/` (local only). U1 to U4 are fixed on `fixes`; the line numbers below are from before the fix. U5 to U7 are open.

| # | Problem | Where | Rule (master plan §7) | Severity |
|---|---|---|---|---|
| U1 | The parental gate can be passed by guessing. Tapping the first answer up to 3 times opened it in 10 of 12 tries (about 70% expected). A wrong answer gives a new question at once, with no limit | `src/components/ui/ParentalGate.tsx:16-22` | 10 | High |
| U2 | Reward, 360×640: the Home button cuts off the new stickers, and nothing shows that the page scrolls | `app/(child)/reward.tsx:33-41` | 3, 8 | Medium |
| U3 | Me, 360×640: the star and sticker totals are hidden behind "My stickers". At 360×740 they are partly hidden | `app/(child)/profile.tsx:65-74` | 3, 8 | Medium |
| U4 | 1.3× text on 360×640: the main button covers content on Welcome, Home (ages 6-10) and Calm. These pages do not scroll. Welcome also loses the top of the mascot | `app/(onboarding)/welcome.tsx:24-25`, `app/(child)/home.tsx:58`, `src/features/calm/CalmScreen.tsx:51` | 12 | Medium |
| U5 | Session plan: a finished step has a contrast of 2.37:1 (4.5:1 needed). Labels are 12 dp and can shrink to about 8 dp | `src/components/child/VisualSchedule.tsx:56`, `:67-70` | 12 | Low |
| U6 | "Hold to stop" is 64 dp high for ages 1-5 (88 dp needed). It can be deliberate, because it is the exit | `src/features/session/HoldToExit.tsx:30-31` | 1 | Low |
| U7 | Radio choices set `selected` and not `checked`. axe-core reports this on the sensory screen. Confirm with TalkBack | `src/features/parent/ParentUi.tsx:166-168` | 12 | Low |

**Fixed**
- U1: the parent types the answer. There are no answer buttons to tap. **Test:** `__tests__/parentalGate.test.ts`. **Commit:** `add4a76`.
- U2, U3: on short screens, or with large text, the Sprout, stars, animal and totals are smaller, and the scroll bar stays visible on Android. **Test:** `__tests__/shortScreen.test.ts`. **Commit:** `3ab37ee`.
- U4: the content of Welcome, Home and Calm scrolls; the main button keeps its place. **Test:** `__tests__/largeText.test.ts`. **Commit:** `97b3d5c`.
- The tests prove the sizes and the structure. The new screens have not been looked at yet.

**Suggested fixes**
- U5: raise the opacity and use the small text size. U6: use `touch.child`. U7: add `checked`.

**What works**
- All 26 screens opened at both sizes with no console error. No red, ✗ or "wrong" was found.
- These flows passed: sign out and in, full onboarding to a new child, sessions for the lisp and autism children, fast taps to Calm and back to the same word, short tap and long hold on exit, and settings that change the next session.
- Automatic checks found no other small button, missing name or low contrast, apart from disabled buttons.

**Web copy only, not counted:** shortened titles such as "My lev…" (the phone shrinks the text), "Show" at the edge of the password box, and green switch knobs.

**Not proved:** real microphone, spoken instructions, confetti (replaced by a stub), Android fonts and layout, TalkBack and speed. The mock microphone does not use the code of fix 4.

## Not planned now

| Finding | Reason |
|---|---|
| After an upload error, the queue waits for the next save, reconnect or restart | Delays uploads, loses nothing |
| An attempt saved during a download is overwritten in word progress | Reproduced; needs a slow network |
| A network voice can be chosen (`voices.ts:39`), so the child's name can reach the voice provider | Only if no local voice exists; not confirmed on a phone |
| `baselineVolume` is saved and never used | Keep the step: it asks for the microphone |
| The recogniser can autocorrect a lisp: `['thun', 'sun']` counts as correct for "sun" | Needs phone data. Do not claim that the app measures a lisp |
| On the both track, "fun" counts as correct for "sun" | The low threshold is a team decision |
| A session closed by force has no end time, so its minutes are not counted | Attempts are kept |
| Six Expo packages are slightly behind; `npm audit` lists 17 issues | No path from app input found. Do not update just before the demo |
| Up to 1500 attempts are rewritten on each save | No slowness measured |
| Import cycle `services` → `stt` / `tts` → `settingsStore` → `services` | Safe at run time |
| Screens have no tests | High effort |
| `docs/00_MASTER_PLAN.md` says Expo Go does not work and links to missing `docs/DEV_*.md` files | Text only |

## Phone checks still open

- [ ] Say a word, then tap the mic at once: the word counts.
- [ ] Sign in on a second phone: Home opens, not onboarding.
- [ ] Read the privacy text at normal and 1.3× text size: nothing is cut off.
- [ ] Parental gate: the number keyboard opens and does not cover the answer box or OK.
- [ ] Open Welcome, Home, Calm, Reward and Me on the smallest phone, at normal and 1.3× text size (U2-U4).
- [ ] Rebuild the demo APK: the one from 2026-12-21 does not contain these fixes.
