# Session state

Updated: 2026-12-29. Details of every finding and fix are in `FIXES.md`.

## Showcase and APK (2026-12-29, newest; replaces older lines that disagree)
- `main` is at `687f00d`: pull requests 5 (README website link), 4 (`docs/showcase`) and pull requests 1 (`fixes`), 2 (`tmp/showcase-shots`, by accident a temporary branch) and 3 (demo keeps progress) are merged. Proof: `git log --oneline origin/main`
- `docs/showcase` holds the README, HCI evidence, walkthrough (draft), `site/` and `docs/media/`. It also removes the temporary `shots/`, `scripts/shots.mjs` and `shots.yml` from `main`. Pull request 4 into `main` is merged; `tmp/showcase-shots` is deleted. Proof: `git ls-remote --heads origin`
- Checks on the merged app code: 192 tests pass, 6 skipped; typecheck and lint pass. Proof: `npx jest -w 2`, `npx tsc --noEmit`, `npx eslint .`
- APK run 52426938934 (`d873bfb`, keeps progress) passed the build and the emulator launch test. Not tested on a physical phone. Proof: the Android demo APK page in GitHub Actions
- `SoundSprout - HCI Project Presentation.pdf` is exported from the user's 9-slide deck. The user wants the deck in the root folder; it is not in Git (not made in this session). Proof: `pdfinfo "SoundSprout - HCI Project Presentation.pdf"`
- Slide 1 does not list Ibrahim, and slide 5 and the README describe emotional intelligence differently. Waiting for the user.
- Mia's Reward page is blank in the web version: confetti fails with `XYWHRect`. Not checked on a phone.
- User decisions: README plus website, real app screenshots, cognitive walkthrough with personas. No outside person has used the app; do not present simulated feedback as real.
- Website run 52442254918 failed at `configure-pages`: GitHub Pages is off (`has_pages: false`) and the site gives 404. Only `umer-tahir1` is admin; the other three have write access. The page files are complete. Proof: `curl -s https://api.github.com/repos/umer-tahir1/HCI_PROJECT_SPEECH_LISPER_THERAPY/actions/runs/52442254918/jobs`
- The website is live from the user's own public repository `mibrahim2027/soundsprout` (branch `gh-pages`, a copy of `site/` and its pictures; later changes to `site/` need a new copy). The README on `main` links to this address (pull request 5, merged). Proof: `curl -sI https://mibrahim2027.github.io/soundsprout/`
- Open: team checks the walkthrough, someone checks the README diagrams on GitHub, an admin turns on GitHub Pages (source: GitHub Actions).

## Now
- GitHub `main` is at `d2fc481`: pull request #1 merged `fixes` (six fixes) on 2026-12-29. Proof: `git log --oneline -1 origin/main`
- Branch `fix/demo-progress` (from `main`, pushed at `d873bfb`, not merged into `main`): the demo build keeps progress on the phone when the app closes. Proof: `git log --oneline origin/main..fix/demo-progress`
- Checks on `842114a`: typecheck and lint pass; 192 tests pass, 6 skipped. Proof: `npx tsc --noEmit`, `npx eslint app src __tests__`, `npx jest -w 2`
- `parentalGate.test.ts` failed once while the typecheck ran at the same time, then passed alone and in a full run. Cause not proved; probably load.
- New demo APK (mock data, real microphone) from `d8d1cc6`: build and emulator start test passed. It has the games and the six fixes, but not the saved progress. Proof: GitHub Actions run 52422713384
- If typecheck rejects a new route, the generated route types are old. Refresh them: `npx expo customize tsconfig.json`
- The graph in `audit/` is from `5fdbb79` and does not contain the games.
- The project folder was on `docs/showcase`, from another session, on 2026-12-29. Use a separate worktree while that session works. Proof: `git worktree list`

## UI test (2026-12-22)
- All 26 screens opened at 360×640 and 412×915 in a web copy with mock data, before U1 to U4 were fixed. Seven problems found (U1 to U7).
- The new screens for U1 to U4 have not been looked at. The tests prove only the gate logic, picture sizes and scrolling structure.

## Next
1. Visual recheck of U1 to U4: one new Colab tab, or headless Chrome on this PC. The user has not chosen.
2. Item 5, sync can lose children and progress: branch `fix/sync-loss`, not started. The most serious open problem. The hosted database also needs `0003_extend_levels.sql`: without it, uploads for levels 11 and 12 are refused and then dropped.
3. U5 to U7, low severity: not started, not approved yet.
4. Item 2, EAS `preview` settings: needs the Supabase values from the user.
5. Phone checks at the end of `FIXES.md`: not done. Also check on a phone that the demo keeps progress after the app closes.
6. Home now shows four choices (Play, Games, Levels, Me); the limit in master plan §7 is three. Not discussed with the team yet.
7. APK with saved progress is ready, from `d873bfb`: build and emulator start test passed on 2026-12-29. Install it on two phones and do the phone checks. Proof: GitHub Actions run 52426938934
8. APK with the real backend: needs the Supabase values as GitHub Actions secrets. Not approved yet.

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
