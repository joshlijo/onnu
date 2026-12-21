# Onnu: the table with three to six players (draft spec)

> 21 Dec 2026: this draft is now in the main spec as **A65, D250 to D254 and Q43 to Q45**, proposed and awaiting Joshua's approval. The numbers below (D249 to D253) were taken before a lobby fix claimed A64 and D249, so they are one higher in the main spec: chips D250, fit budget D251, order D252, direction badge D253, turn marker D254. The main spec is the one to edit.


Draft of 20 Dec 2026. Nothing here is approved. No code has changed.

## Bottom line

With three or four players the laptop table is fine, but the phone table breaks below about 400 px wide. At 360 px the opponents stack in two or three rows, push the hand below the fold, and Draw and Pass need a scroll. The cause is one CSS rule plus the size of each opponent box. The fix is a slimmer opponent chip on phones, with the table order and direction made easier to read.

## Conflicts with existing rules, listed first

| Existing rule | Conflict | How this draft handles it |
|---|---|---|
| D99 (phone table: "the opponents' boxes at the top as today") | A slimmer chip changes the box D99 keeps | Marked as a revision of D99 in place, if approved |
| D23 (opponents "in seat order") | Clockwise-from-me changes that order | Marked as a revision of D23 in place, if approved |
| Your notes: "mockups first" for the 4 to 6 player table | This draft proposes looks | Every look decision below waits for mockups; none is final |
| `docs/2026-11-27-onnu-design.md` has uncommitted edits (A63, D248, proposed) | Editing it now would mix this with those | This draft is a separate file. Numbers continue after A63 and D248. The amendment row goes into the spec only once you approve |

## Context

How it was measured (20 Dec 2026, local dev servers, Chromium on a Mac):

- 3 players: localhost, 127.0.0.1 and `[::1]` as three separate players. 4 players: `p1` to `p4` on `.localhost`.
- Real turns were played in both games (draws, number plays, a Poda skip). Turn markers, the played-card text and the card counts all updated correctly on every seat.
- Phone sizes were measured by putting the live room in an iframe of that width and height, so the page's own media queries ran. Chrome would not make the window narrower than 500 px.
- Not covered: Safari and WebKit, a real phone, and a 2-player baseline at the same sizes.

### Results (page height needed against the screen; "overflow" is the scroll needed to reach Draw and Pass)

| Screen (w×h) | 3 players: opponent rows / overflow | 4 players: opponent rows / overflow |
|---|---|---|
| 360×640 | 2 rows, 296 px / 158 px | 3 rows, 452 px / 277 px |
| 360×660 | 2 rows / 101 px | 3 rows / 257 px |
| 360×740 | 2 rows / 119 px | 3 rows / 231 px |
| 390×664 | 1 row, 140 px / 0 | 2 rows, 296 px / 97 px |
| 390×750 | not measured | 2 rows / 65 px |
| 390×844 | 1 row / 0 | 2 rows / 0 |
| 412×780 | 1 row / 0 | 2 rows / 35 px |
| 412×915 | 1 row / 0 | 2 rows / 0 |
| 1440×900 | 1 row / 0 | 1 row / 0 |

Same measurement for 5 and 6 players (done later on 20 Dec 2026, five and six test players on their own `.localhost` origins):

| Screen (w×h) | 5 players (4 opponents): rows / overflow | 6 players (5 opponents): rows / overflow |
|---|---|---|
| 360×640 | 4 rows, 608 px / 433 px | 5 rows, 764 px / 626 px |
| 360×740 | 4 rows / 387 px | 5 rows / 587 px |
| 390×664 | 2 rows, 296 px / 97 px | 3 rows, 452 px / 290 px |
| 390×844 | 2 rows / 0 | 3 rows / 171 px |
| 412×780 | 2 rows / 35 px | 3 rows / 235 px |
| 412×915 | 2 rows / 0 | 3 rows / 100 px |
| 1440×900 | 1 row / 0 | 2 rows, 296 px / 0 |

What the numbers say:

- 6 players overflow on every phone size tested, including 412×915. At 360 px the piles and hand are off the screen entirely.
- 5 players behave like 4 on phones from 390 px up (both are two rows) and are worse at 360 px.
- The laptop still fits 6 players, on two rows.

- 3 players fit from 390 px wide up. 3 players at 360 px do not.
- 4 players need a screen about 844 px tall to avoid a scroll. A normal phone browser shows less than that.
- At 360×640 with 4 players, the whole hand is below the fold.
- Laptop: all fine, with room to spare.

### Cause (read in code, not guessed)

- `.opponents` in `apps/web/src/table/table.css` is `flex-wrap: wrap`.
- Each `.opponent` box is about 161 px wide: seven card backs (`MAX_BACKS = 7` in `opponents.tsx`), a count, and padding.
- Two boxes plus the 1 rem gap are 338 px. A 360 px phone leaves 328 px, so the second box wraps. That is why 360 px is a cliff and 390 px is not.

### Two things seen but not measured

- The opponents are always listed in seat order, so from Eli's seat in the 4-player game the row read Dee, Fay, Gus. The player after Eli was Fay, not the first one shown.
- No turn direction is drawn on the table. `view.direction` is read only to order the deal (`table-screen.tsx`). Thirumbu (reverse) is in the deck.

## Decisions (all provisional; none decided yet)

**D249. Phone opponents are slim chips.** At 700 px wide or less, each opponent is a chip of avatar, name, card count and the turn marker, in a row. Target: three opponents in one row at 360 px (about 100 px each), five opponents in two rows. Card backs are dropped on phones or cut to at most 3. · Why: it removes the wrap that causes every overflow above, and the number already says the exact count. · Options: (a) chip with no backs; (b) chip with 3 small backs; (c) two columns of today's box, 2 rows for 4 players; (d) leave as is and let the table scroll. · Status: provisional. Direction picked by Joshua by MCQ on 20 Dec 2026 (option a). Look A (vertical chip) picked by Joshua by MCQ on 21 Dec 2026, after the mockups. (Joshua; revises D99 if approved)

**D250. A fit budget, so the fix is measurable.** On a phone, Draw and Pass are visible without scrolling at 360×640 for two to six players, measured with the same script as above. If six players cannot meet it, the shortfall is written down, not hidden. · Why: A62 made this promise for short screens and it should hold for bigger tables. · Options: the same budget from 360×700 instead; 2 to 4 players only. · Status: provisional. Nothing proves it can be met for 6 players yet. (Claude's call)

**D251. Opponents run clockwise from you.** The first chip is the player who plays after you; the last plays just before you. When the direction reverses, the order flips with it. · Why: "who is next" becomes the first thing you see, with no need to count seats. · Options: keep seat order (D23) and mark "next" instead; keep as is. · Status: provisional; observed, not measured. Picked by Joshua by MCQ on 20 Dec 2026 (clockwise from me). (Joshua; revises D23 if approved)

**D252. The direction is shown, above the word on the draw deck.** A small ring-arrow badge, 1.6 rem, sits inside the deck's dashed frame just above the word "Onnu", with a paper fill and an ink outline like the other badges (`multiplayer-arrow-11-badge-above-onnu-final.png`). It turns the other way after a Thirumbu. It is shown only when three or more players are seated, never in a 2-player game, where direction means nothing. · Why: nothing on the table says which way play goes, and with three or more players it matters. · Options (all drawn): the corner of the piles; inside the colour pill; a "next" tag; over the word; a ring around the word; low on the deck; the deck's top-left corner; above the word without a badge. · Status: provisional; mockup only. The reversed look was not drawn. Joshua then asked for it a little lower: the badge's top moved from 0.95 rem to 1.2 rem below the deck's top (`multiplayer-arrow-12-badge-above-onnu-lower.png`). At that spot the badge's bottom edge (about 45 px) is past the top of the word's box (about 32 px) and touches the letters; lower would overlap them. (Joshua: position, ring badge, 1.6 rem, 3 or more players only, by MCQ on 21 Dec 2026)

## Open questions

| # | Question | Who answers |
|---|---|---|
| Q43 | Do 5 and 6 players meet D250 with D249's chips? Today they do not (tables above). Rough estimate only: chips of about 100 px wide fit 3 to a row at 360 px, so 6 players would be 2 rows. That is unmeasured until a mockup is built and run | Claude, from the mockups |
| Q44 | Does the Safari tab on a real iPhone (and the S23) match these numbers? | Joshua, on his devices |
| Q45 | Does it matter that the card backs go on phones? They show the exact count already | Joshua, from the mockups |

## Mockups (20 Dec 2026)

Files are in `docs/mockups/table/`, named `multiplayer-*.jpg`. They are screenshots of the live local games with the chip styles injected as CSS, at 360×640, 390×664 and 412×780 side by side, so the piles, hand and scene are the real ones. Nothing in the code changed. Each set has the table as it is now and the three chip looks.

| Look | What it is | Width |
|---|---|---|
| A. Vertical chip | Avatar, name below, count as a small ink badge on the corner | 5.4 rem |
| B. Pill | Avatar left, name and "7 cards" to its right | 6.4 rem |
| C. Avatar and badge | A smaller frosted box with a tiny name | 3.8 rem |

| Players | Today | A | B | C |
|---|---|---|---|---|
| 3 | 2 rows at 360, Draw and Pass hidden | 1 row, all fit | 1 row, all fit | 1 row, all fit, smaller than needed |
| 4 | 3 rows at 360, hand hidden | 1 row, all fit | 1 row, all fit | 1 row, all fit |
| 6 | 5 rows at 360, piles hidden | 2 rows (3+2 at 360 and 390, 4+1 at 412), all fit | 2 rows, all fit | 1 row, all fit, names are tiny |

What the mockups show:

- Every look brings Draw and Pass back into view at all three sizes, with 3, 4 and 6 players. This is judged by eye from the screenshots, not re-measured with the script.
- A and B are the most readable. C is the only one that holds six players on one row, at the cost of small avatars and names.
- The turn marker (the chappal) is anchored to the top-right corner of a seat box (`seat-anchors.ts`). On A and C it covers the count badge. On B it covers part of "7 cards". Whichever look is picked, that anchor must move, and it is not part of the mockup.
- The opponents are in seat order in these shots, and the viewer was seat 1 in each game, so the clockwise order (D251) would not change them. It matters from the other seats.

Direction marker (D252), drawn on look A for 3 players:

| Variant | File | Note |
|---|---|---|
| 1. Ring arrow badge at the corner of the piles | `multiplayer-arrow-1-ring-on-piles.jpg` | Clear, small, and does not touch the chips |
| 2. Ring arrow inside the colour pill | `multiplayer-arrow-2-ring-in-colour-pill.jpg` | Tidy, but easy to miss; it also moves the pill |
| 3. A "next" tag under the first chip | `multiplayer-arrow-3-next-tag.jpg` | Shows who is next but not the direction. The between-chip chevrons I tried did not show |

For a reversal, the ring arrow would turn the other way. That was not drawn.

Turn marker on look A (4 players, Eli to play; files `multiplayer-chappal-*.png`):

| Option | What it does | Result in the mockup |
|---|---|---|
| 0. Today | Top-right corner of the box | Covers Eli's count badge and part of the avatar |
| 1. Top-left corner | The marker moves to the opposite corner | Badge is clear; the marker covers the left edge of the avatar |
| 2. Badge to bottom-right | The count badge moves down; the marker stays top-right | Both readable; the marker still covers the right edge of the avatar |
| 3. Below the chip | The marker hangs under the box | Covers nothing on the chip, but hangs into the scene, and on a 2-row table it would sit on the row below |

Asked for by Joshua on 21 Dec 2026, drawn the same day (the scene had turned to its night version by then):

| Option | File | Result |
|---|---|---|
| Direction 4. Ring-arrow badge over the word "Onnu" on the draw deck | `multiplayer-arrow-4-badge-on-the-deck-word.png` | Easy to see, but it covers the lower half of the word and the Tamil line |
| Direction 5. A ring around the word | `multiplayer-arrow-5-ring-around-the-deck-word.png` | The ring is bigger than the card's face, so it runs through the letters. Poor |
| Direction 6. Badge low on the deck | `multiplayer-arrow-6-badge-low-on-the-deck.png` | Does not cover the word, but it lands on the "91 left" pill |
| Chappal 4. Smaller (1.5 rem, was 2.2 rem), badge stays top-right | `multiplayer-chappal-4-smaller-badge-top-right.png` | Better, but it still covers most of Eli's badge |
| Chappal 5. Smaller, badge moves bottom-right | `multiplayer-chappal-5-smaller-badge-bottom-right.png` | Everything readable at all three widths. The marker is small but still clear |

Joshua asked "how about bottom left" for the smaller chappal. That could mean the badge or the chappal, so both were drawn:

| Option | File | Result |
|---|---|---|
| Chappal 6. Smaller chappal top-right, count badge at the bottom-LEFT | `multiplayer-chappal-6-smaller-badge-bottom-left.png` | Both readable; the badge sits beside the name |
| Chappal 7. Smaller chappal at the bottom-LEFT, badge stays top-right | `multiplayer-chappal-7-smaller-chappal-bottom-left.png` | Both readable; at 360 px the chappal pokes slightly past the chip toward the menu button |

Joshua then sent a crop of the draw deck's top-left corner (the purple edge above and left of the white card) and asked for a small arrow there, like the first ring badge. Drawn on look A with the chappal-6 layout:

| Option | File | Result |
|---|---|---|
| Direction 7. Small ring badge (1.55 rem) straddling the deck's top-left corner | `multiplayer-arrow-7-small-badge-at-deck-top-left.png` | Clear at all three widths; covers neither the word, the Tamil line nor the "91 left" pill |
| Direction 8. A bare paper-coloured arrow on the purple edge | `multiplayer-arrow-8-bare-arrow-at-deck-top-left.png` | Too small, and it is cut by the edge of the white card |

Joshua then said "above the word Onnu", so the arrow goes inside the dashed frame, between its top edge and the word. Drawn as a flat ink ring arrow with no badge:

| Option | File | Result |
|---|---|---|
| Direction 9. 1.2 rem | `multiplayer-arrow-9-above-onnu-small.png` | Covers nothing, reads as part of the card |
| Direction 10. 1.6 rem | `multiplayer-arrow-10-above-onnu-larger.png` | Easier to see; sits a little closer to the word |

The arrow is drawn pointing clockwise only. How it looks after a Thirumbu (turned the other way) was not drawn.

The rest of this note is about the middle and bottom of the deck, which are the places that do not work. A deck arrow has no clean spot on the card back: the middle covers the word, and the bottom meets the "91 left" pill. A real build could move that pill, which was not tried.

**D253. The turn marker has its own spot on a chip.** Not decided. Today's corner collides with the count badge on every chip look. Option 2 leaves the marker's code path alone and moves only the badge. · Options: 1, 2 and 3 above. · Status: provisional; mockup only, not run in a real build. Joshua picked chappal option 6 by MCQ on 21 Dec 2026: a smaller chappal (1.5 rem, was 2.2 rem) stays top-right and the count badge moves to the bottom-left. `seat-anchors.ts` insets would be re-checked in the build. (Joshua)

## Plan, once approved

1. ~~Mockups first~~ Done (above). Waiting for your picks of look and arrow.
2. Add the amendment row (A64) to `docs/2026-11-27-onnu-design.md`, after A63 is settled.
3. One commit for the chip, then a measured re-run of the table above, and `pnpm check`.
