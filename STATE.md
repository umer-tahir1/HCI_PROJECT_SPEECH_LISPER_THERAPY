# Session state

Updated: 2026-12-29. Details of every finding and fix are in `FIXES.md`.

## Showcase and APK (2026-12-29, newest; replaces older lines that disagree)
- `fixes` is merged into `origin/main` (`d2fc481`). Proof: `git log --oneline -1 origin/main`
- New demo APK from `d8d1cc6` is ready: Actions run 52422713384, build and emulator launch passed. Not tested on a physical phone.
- README, `docs/HCI_EVIDENCE.md`, `docs/WALKTHROUGH.md`, `site/` and `docs/media/` are on local branch `docs/showcase`, not pushed. Proof: `git log --oneline origin/main..docs/showcase`
- Tests on the same app code: 189 passed, 6 skipped. Proof: `npx jest`
- Screenshots come from the temporary remote branch `tmp/showcase-shots` (user approved it). Delete it after approval.
- Mia's Reward page is blank in the web version: confetti fails with `XYWHRect`. Not checked on a phone.
- User decisions: README plus website, real app screenshots, cognitive walkthrough with personas. No outside person has used the app; do not present simulated feedback as real.
- Open: team checks the walkthrough, approval to push and open a pull request, an admin turns on GitHub Pages (source: GitHub Actions).

## Now
- Work is on the local branch `fixes`. `main` is at `95df9db`, the same as GitHub, and is merged into `fixes` (`84a2ac2`, no conflicts). The fixes are not pushed. Proof: `git log --oneline main..fixes`
- Merged into `fixes`: 4 mic tap, 3 new-phone sign-in, 1 privacy text, U1 parental gate, U2 and U3 short screens, U4 large text. Proof: `git log --merges --oneline main..fixes`
- Checks on `fixes` at `84a2ac2`: typecheck and lint pass; 189 tests pass, 6 skipped. Proof: `npx tsc --noEmit`, `npx eslint .`, `npx jest -w 2`
- If typecheck rejects a new route, the generated route types are old. Refresh them: `npx expo customize tsconfig.json`
- GitHub `main` still has every problem fixed here: it did not change the faulty code. Proof: `git diff 954fe36 main -- src/services/speech/stt.ts src/components/ui/ParentalGate.tsx`
- No change to packages, types or config. Proof: `git diff --stat main fixes -- package.json package-lock.json src/types src/config`
- The graph in `audit/` is from `5fdbb79` and does not contain the games.

## UI test (2026-12-22)
- All 26 screens opened at 360×640 and 412×915 in a web copy with mock data, before U1 to U4 were fixed. Seven problems found (U1 to U7).
- The new screens for U1 to U4 have not been looked at. The tests prove only the gate logic, picture sizes and scrolling structure.

## Next
1. Visual recheck of U1 to U4: one new Colab tab, or headless Chrome on this PC. The user has not chosen.
2. Item 5, sync can lose children and progress: branch `fix/sync-loss`, not started. The most serious open problem. The hosted database also needs `0003_extend_levels.sql`: without it, uploads for levels 11 and 12 are refused and then dropped.
3. U5 to U7, low severity: not started, not approved yet.
4. Item 2, EAS `preview` settings: needs the Supabase values from the user.
5. Phone checks at the end of `FIXES.md`, then a new demo APK. The APK of 2026-12-21 does not contain these fixes.

6. Home now shows four choices (Play, Games, Levels, Me); the limit in master plan §7 is three. Not discussed with the team yet.

## Rules from the user
- Ask before any push, before any use of the live Supabase or the shared test account, and before a contract change or a new package.
- Never print `.env` values.
- For each fix: branch `fix/<name>` from `main`, failing test first, smallest fix, all checks, then merge into `fixes` with `--no-ff`.
- Keep answers short. Prefer headless tools.

## Environment
- This PC has 8 GB of memory, and 849 MB was free at the last check. Do not run Metro or a web build here at that level: it was stopped once for low memory.
- `colab-mcp` needs an open browser tab. Large image outputs came before most dropped links, and each reconnect opens a new tab.
- The Colab web copy does not contain U1 to U4. The cell that adds them never ran.
- `audit/` (report, graph, screenshots) is local only. Proof: `.git/info/exclude`
