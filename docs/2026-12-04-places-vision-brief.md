# Places redo: vision brief (4 Dec 2026)

Status: brainstorm paused, nothing built. **5 Dec 2026:** done; the decisions are spec amendment A32 (D121–D131). This brief hands the work to a fresh session. It is not a spec amendment; the amendment (revising D105 and D108) comes after Joshua approves a vision.

## Why a redo

A25 Part 2 (places, PR #26, deployed as 84c7db88) split each place into a loose sky, two hills and a separate landmark placed by CSS. They no longer compose: the Lighthouse is a tower beside a floating sea bar, landmarks are tiny, hills look the same everywhere, most of the screen is empty sky, and it is worse on a phone.

## What Joshua has decided (keep)

1. One composed scene per place, filling the whole background, not loose pieces.
2. Keep the small place picture at the start of each Home row (D108's idea).
3. Keep the life layer: clouds and the kite (D107). Reduce motion stills it.
4. Places are modelled on South India: Kerala, Chennai/Thanjavur and Bangalore, two each. All six current places (Palms, Lighthouse, Backwater, Tea hills, Jungle elephant, Paddy fields) are replaced.
5. Places picked in the session, with the specifics chosen:
   - Kerala: Backwaters (Alleppey kettuvallam houseboat); Tea hills (Munnar terraces, small hut).
   - Chennai: Filter coffee (steel davara and tumbler on a window ledge, Marina beach outside: sky, sea, then sand to the ledge).
   - Thanjavur: Big Temple (Brihadeeswarar tower). No Nandi. Joshua did not like any of the three scenes drawn; it needs a new idea.
   - Bangalore: Lalbagh glass house (tree small); a second place that is not a garden. Namma Metro with a city skyline was Joshua's pick; four Metro scenes were drawn, none chosen. Cubbon Park was dropped (too like Lalbagh).
6. Two compositions per place: wide for laptop, tall for phone. The laptop may carry more detail and fun (tiny life, side scenery). The phone is its own design, not the laptop scene pasted small. Joshua liked the phone "pattern field and a stamp" idea and wants more life in it.
7. Style leaned to mid-century travel poster (flat colour blocks, no outlines). Joshua said he likes it, then said the results were still not right.

## What is not working (Joshua, end of session)

- The pictures have no personality or charm.
- No mood or atmosphere.
- They do not look drawn by a person; they look built from shapes.
- Night looks like the day picture with the brightness turned down. Night must be a separately designed scene with its own light (lit windows, lanterns, glow, a different sky), not a darkened copy. Day and night are D106; dawn and golden hour are also in the spec.
- Joshua: "I think I need a new vision, something needs to change."

## What was tried (do not repeat)

All in `~/code/onnu-backups/places-mockups/` (copies also under `.superpowers/brainstorm/`, which is untracked):

| File | What it is | Result |
|---|---|---|
| places.html, places-2.html | The tiles Joshua approved in A25 | The visual standard he liked: small composed pictures |
| places-cities.html | Six city places, detailed, saturated | Too busy |
| places-cities-2.html | Calmer: silhouette plus one clue, soft base | Still not loved |
| places-cities-3.html | Four styles (poster, paper-cut, mural, ink) from one scene, plus four phone layouts | Poster liked; pattern-field phone liked |
| places-cities-4.html | Poster style: set, Metro x4, Temple x3, phone pattern with life toggles | Not convinced: no personality, night is a dimmed day |

Lesson: every gallery was one scene per place with a formula (tone mixing) for time of day and a style filter on top. That cannot produce personality or a designed night. Do not generate styles by transforming one scene.

Rejected earlier: `.superpowers/brainstorm/11752-1796377820/content/lighthouse-scenes.html`.

## How the new session should run

1. Read this brief, MEMORY.md and `project-onnu-plan-status.md`, then spec A25 and D105 to D108. Use `superpowers:brainstorming`, then `decision-spec`, then `writing-plans`. No product code until Joshua approves a design.
2. Start with an open interview about the feeling, no drawings at first (Joshua's choice): what each place should feel like at day and at night, in his words. Every question is an MCQ with one option recommended (Joshua's standing rule).
3. Propose a vision in words and one rough sketch. Do one place first (the filter coffee is the best test: a small, human scene with a lot of character), in several very different visions, before scaling to six.
4. Design night, dawn and golden hour as their own scenes with their own light, not as tone shifts.
5. Show mockups made as real SVG, wide and tall, day and night, with a stand-in for the table (opponent chips, two piles, action pill, hand) so landmarks are judged against what covers them.

## Constraints (unchanged)

- Flat SVG only, no gradients (D18, D50); only transform and opacity animate; reduce motion stills the life layer.
- On a laptop the centre column is the table; landmarks must not sit under the cards. A 15+ card hand may cover a side landmark (accepted).
- On a phone, opponents are at the top, piles in the middle (1.35x, D99), hand at the bottom: only strips of the scene show.
- Personal words live only in `apps/web/src/content/`. Never reuse Thuriyam material. Surprise rules in CLAUDE.md apply: nothing to her device before reveal day, never suggest contacting her.
- Profile page (change name and avatar) is a separate later brainstorm, not part of this.

## Code today (for the amendment)

`apps/web/src/scene/`: `place-id.ts`, `place-types.ts`, `place-backdrop.tsx`, `places/<id>.tsx` x6, `place-scene.tsx`, `table-scene.tsx`, `scene-life.tsx` and `.css`, `time-of-day.ts` (dawn 06, day 07, golden 17, night 18), `scene.css`. `PLACE_NAMES` is in `apps/web/src/content/words.ts`. Home thumbnails: `apps/web/src/screens/your-games.tsx`, `styles/home.css`. Screenshots of every place and time: `ONNU_PLACES=1 pnpm --filter @onnu/web exec playwright test e2e/places.spec.ts`. Phone checklist rows S1 to S3 were never run and will be replaced.

## Where the repo stands

origin/main is 9f6c82e (A25 Part 2). Cut any branch from origin/main; local main is stale on purpose.
