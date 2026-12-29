# SoundSprout showcase: README, evidence documents and website

## Intent
Let the professor find proof for every graded item quickly, and make a first-time visitor want to try the app. The grade comes first, marketing second.

## Approaches
1. README only: one place, limited layout.
2. README plus short documents: short front page, evidence one click away.
3. **Chosen by the user:** README plus a website. Strongest marketing, most work. To avoid writing everything twice, the README carries the graded content and the website carries the stories.

The user also requires real app screenshots on both.

## Deliverables
| File | Job |
|---|---|
| `README.md` | Graded front page |
| `docs/HCI_EVIDENCE.md` | The 13 HCI rules: rule, what the app does, screen, code or test |
| `docs/WALKTHROUGH.md` | Cognitive walkthrough with three personas |
| `site/index.html`, `site/style.css` | Website, plain HTML and CSS, no new packages |
| `docs/media/` | Screenshots and diagrams, used by both |
| `.github/workflows/pages.yml` | Publishes `site/` and `docs/media/` |

## README order, by graded item
1. Opening picture, one-sentence promise, APK and website links, table linking each graded item to its section
2. Problem, background, motivation, users (1, 2)
3. Use cases (2, 3)
4. Objectives, scope, features, constraints (3)
5. Intelligence: type and extent (4, 5)
6. Accessibility, inclusivity, HCI rules and validation (6)
7. Ethics and privacy (7)
8. How it can evolve, all marked as planned (8)
9. Visual design: colour, motion, pictures (9)
10. How to run it, team, picture credits

## Use cases
Each is a strip of real screens with one caption per step.
1. Ali, autism track: a calm, predictable session
2. Zara, lisp track: practising s, z and th
3. Ali becomes frustrated: Calm-Down Mode and back to the same word
4. A parent sets up a child, reads progress and changes a setting
5. A child practises through the three games

## Look
- **Main idea:** one word card seen by two children, the same screen side by side in the soft and the bright palette. This is the one bold element; the rest stays quiet.
- **Colour:** the app's tokens from `src/theme/palettes.ts`. Ali's parts use the soft palette and Zara's use the bright one, so colour carries meaning.
- **Type:** Baloo 2 for headings and Nunito for text, as in the app.
- **Website layout:** left-aligned. The two children run as two parallel columns on wide screens and stack on phones.
- **Motion:** only a switch the visitor uses to change the child. Reduced motion is respected.
- **Accessibility:** contrast of at least 4.5:1, alt text on every picture, keyboard focus, no red.

## Honesty rules
- The app uses fixed rules, not a trained model. Adaptive and emotional are claimed; predictive is described as limited to ordering words by interest.
- Difficulty changes speech speed, retries and level unlocks. It does not swap words during a session.
- It is a practice helper. Never say it measures, diagnoses or treats a lisp.
- Speech is recognised on the phone by default. A parent can allow online recognition, which sends audio to the phone's speech provider.
- Name the data that is saved: name, animal, age group, practice type, interests, settings and scores.
- Validation is a cognitive walkthrough by the team, plus UI and automated tests. No invented users, quotes or results. Testing with children and therapists is a next step.
- Open problems, including possible loss of progress during sync, appear under limitations.
- Statistics about the problem need a checked source with a link. Without one, leave the number out.
- Screenshots come from the web version with sample data, and a caption says so.

## Constraints
- This PC has too little free memory to run the app. A GitHub runner builds the web version and takes the pictures with Playwright. The capture script and workflow stay on a temporary branch.
- The website needs GitHub Pages turned on by a repository admin.
- No change to app code, contracts or packages.
- `main` changes only when the team approves. Any push needs the user's approval.

## Not included
App demo inside the website, video, custom domain, other languages.

## Done when
- Every graded item links to a section with proof.
- Every link and picture resolves, checked by a script.
- The website is checked by screenshot at phone and desktop width.
- The team has checked the walkthrough.

## Left to the builder
Exact wording, the final choice of screens, diagram drawing method, picture sizes.
