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
- [ ] Rebuild the demo APK: the one from 2026-12-21 does not contain these fixes.
