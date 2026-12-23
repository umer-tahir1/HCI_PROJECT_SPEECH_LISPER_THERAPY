# Session state

Updated: 2026-12-23. Details of every finding and fix are in `FIXES.md`.

## Now
- Work is on the local branch `fixes`. `main` is at `954fe36`. Nothing is pushed. Proof: `git log --oneline main..fixes`
- Merged into `fixes`: 4 mic tap, 3 new-phone sign-in, 1 privacy text, U1 parental gate, U2 and U3 short screens, U4 large text. Proof: `git log --merges --oneline main..fixes`
- Checks on `fixes` at `5fdbb79`: typecheck and lint pass; 187 tests pass, 5 skipped (live Supabase). Proof: `npx tsc --noEmit`, `npx eslint .`, `npx jest -w 2`
- No change to packages, types or config. Proof: `git diff --stat main fixes -- package.json package-lock.json src/types src/config`
- The graph in `audit/` matches `5fdbb79`: one known import cycle, no new one. Proof: `npx madge@8 --circular --extensions ts,tsx --ts-config tsconfig.json app src`

## UI test (2026-12-22)
- All 26 screens opened at 360×640 and 412×915 in a web copy with mock data, before U1 to U4 were fixed. Seven problems found (U1 to U7).
- The new screens for U1 to U4 have not been looked at. The tests prove only the gate logic, picture sizes and scrolling structure.

## Next
1. Visual recheck of U1 to U4: one new Colab tab, or headless Chrome on this PC. The user has not chosen.
2. Item 5, sync can lose children and progress: branch `fix/sync-loss`, not started. The most serious open problem.
3. U5 to U7, low severity: not started, not approved yet.
4. Item 2, EAS `preview` settings: needs the Supabase values from the user.
5. Phone checks at the end of `FIXES.md`, then a new demo APK. The APK of 2026-12-21 does not contain these fixes.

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
