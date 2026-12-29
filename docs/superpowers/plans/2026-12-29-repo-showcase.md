# Repo showcase implementation plan

> Execute in this session with superpowers:executing-plans.

**Goal:** a graded README, two evidence documents and a marketing website, all with real app screenshots.
**Spec:** `docs/superpowers/specs/2026-12-29-repo-showcase-design.md`
**Tech:** Markdown, plain HTML and CSS, GitHub Actions, Playwright on the runner only.

## Global constraints
- Team line: Umer Tahir, Ibrahim, Abbas, Haris. Course: CS337 HCI. No roles.
- The lisp child is Mia and the autism child is Ali, as in the sample data.
- No app code, contract or package change. The honesty rules in the spec apply to every sentence.
- `main` changes only with team approval. Only the temporary branch `tmp/showcase-shots` is approved for pushing.

## Review focus
- Picture missing or link broken: the check script fails.
- Phone-width visitor: no sideways scrolling at 360 px.
- Keyboard or reduced-motion visitor: the child switch works and nothing moves.
- Visitor without JavaScript: both children's stories are visible.
- Reader on GitHub dark mode: diagrams and transparent pictures stay readable.

## Tasks
- [ ] **1. Capture.** `tmp/showcase-shots`: `scripts/shots.mjs` and `.github/workflows/shots.yml` export the web app on sample data, drive it at 412×915 and commit pictures to `shots/` on that branch. Pass: every scene has pictures, and I have looked at each chosen one.
- [ ] **2. Media.** Copy the chosen pictures to `docs/media/`, named by use case and step. Add the opening picture and two diagrams (decision loop, data flow). Pass: each file under 300 KB, text readable.
- [ ] **3. Evidence.** `docs/HCI_EVIDENCE.md` (13 rules, each with app behaviour, screen, code or test link) and `docs/WALKTHROUGH.md` (three personas, tasks, the four standard walkthrough questions, findings, fixes, open problems). Pass: every code link exists and every claim is confirmed in code.
- [ ] **4. README.** Sections in the spec's order, with the graded-item table first. Pass: `node scripts/check-links.mjs` reports 0 broken.
- [ ] **5. Website.** `site/index.html`, `site/style.css`, `.github/workflows/pages.yml` (publishes only from `main`). Pass: screenshots at 360 and 1280 px, plus the review focus checks.
- [ ] **6. Final check.** Link check, `npx tsc --noEmit`, `npx eslint .`, `npx jest`; update `STATE.md` and `docs/PROGRESS.md`. Then ask for approval to push and open a pull request, and to delete the temporary branch.
