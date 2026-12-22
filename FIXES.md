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
