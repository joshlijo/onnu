# Home and your profile, Part 1 (A45) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Home becomes today's place with your games in a sheet, and your avatar opens a profile with Card album, How to play and your settings.

**Architecture:** Web only. Home reuses `PlaceScene`, `useSceneClock`, `YourGames` and `PingsButton`. Three new routes in the existing route module. No server or protocol change.

**Tech Stack:** TypeScript, React 19, Vitest on happy-dom, Playwright.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A45 Part 1: D167–D173. Mockups in `docs/mockups/home/`: `home-looks.html` (A), `home-laptop.html` (L1), `profile-layouts.html` (3), `inner-screens.html`.

**Branch:** `feat/a45-home-profile`, cut from `main` after A46 merges. One commit for the whole part, only when Joshua asks, no co-author lines. Parts 2 and 3 get their own plans after this one ships.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- Test first. A `describe` names the D-number it pins. No personal words in tests.
- Every word on screen is in `apps/web/src/content/` (D51).
- Flat only (D18) outside the place scene. The phone breakpoint is 700 px (`PHONE_QUERY`).
- Only the Card album and How to play tiles exist in this part (D170).
- Done = `pnpm check` output shown, plus `pnpm e2e` once.

## Review Focus

- Opening `/me/album` directly (no history), then the on-screen back button: goes to the profile, never leaves the app.
- A signed-out visit to `/me`: the name screen, then the profile.
- Twenty open games on a 360 × 640 phone: the list scrolls and New game stays on screen.
- Pings blocked in the browser: Home's strip shows the blocked line, not a dead button.
- The scene fails to load: Home still works over the band's flat colour (`PlaceScene` already does this; do not wrap it in anything that waits).

---

## File Structure

| File | Responsibility |
|---|---|
| `src/route.ts` (modify) | The three new routes and `goBack` |
| `src/content/profile.ts` (create) | Profile, album and rules words |
| `src/ui/pings-button.tsx` (modify) | Gains the strip form |
| `src/ui/screen-header.tsx` (create) | Round back button and title |
| `src/screens/home-screen.tsx` (rewrite) | Scene, tag, avatar button, sheet |
| `src/screens/profile-screen.tsx` (create) | Little doors and settings list |
| `src/screens/card-album-screen.tsx` (create) | Eight cards, one line each |
| `src/screens/how-to-play-screen.tsx` (create) | Five rules |
| `src/signed-in.tsx` (create) | Which screen a signed-in route shows, moved out of `app.tsx` |
| `src/app.tsx` (modify) | Uses `SignedIn` |
| `src/styles/home.css` (modify), `src/styles/profile.css` (create) | Look; import the new file in `main.tsx` |

Paths are under `apps/web/`.

---

### Task 1: Routes and going back (D171)

**Files:** Modify `src/route.ts`; test `test/route.test.ts`.

**Interfaces:**
- Produces: `Route` gains `{ name: "me" } | { name: "album" } | { name: "rules" }`; `ME_PATH = "/me"`, `ALBUM_PATH = "/me/album"`, `RULES_PATH = "/me/rules"`; `goBack(parent: string): void`.

- [ ] **Step 1: Write the failing tests.**

```ts
describe("D171 profile routes", () => {
  it("parses the profile and its screens", () => {
    expect(parseRoute("/me")).toEqual({ name: "me" })
    expect(parseRoute("/me/album")).toEqual({ name: "album" })
    expect(parseRoute("/me/rules")).toEqual({ name: "rules" })
    expect(parseRoute("/me/score")).toEqual({ name: "home" })
  })

  it("goBack steps back through a page the app pushed", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined)
    navigate("/me")
    goBack("/")
    expect(back).toHaveBeenCalledOnce()
    back.mockRestore()
  })

  it("goBack on a page opened directly goes to its parent without leaving the app", () => {
    window.history.replaceState(null, "", "/me/album")
    const back = vi.spyOn(window.history, "back")
    goBack("/me")
    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe("/me")
    back.mockRestore()
  })
})
```

- [ ] **Step 2:** `pnpm --filter @onnu/web exec vitest run test/route.test.ts`. Expected: FAIL, `goBack` is not exported.
- [ ] **Step 3: Implement.** `navigate` pushes the state `{ inApp: true }`; `goBack` calls `history.back()` when `history.state` is a record with `inApp`, else `replaceRoute(parent)`. Read `history.state` as `unknown` and narrow it.
- [ ] **Step 4:** Same command. Expected: PASS.

### Task 2: The pings strip (D169)

**Files:** Modify `src/ui/pings-button.tsx`; test `test/pings-button.test.tsx`.

**Interfaces:**
- Produces: `PingsButton` takes `strip?: boolean`. With `strip`, it renders nothing once the state is `"on"`, and its element has the class `pings-strip`.

- [ ] **Step 1: Write the failing test** `describe("D169 pings strip")`: render with `strip` and `fakePlatform()`; fetch answers the public key then 204; the button reads `PINGS_BUTTON.turnOn` and has class `pings-strip`; after a click, `await waitFor` that `queryByTestId("pings-button")` is null. A second test: `fakePlatform({ permission: () => "denied" })` with `strip` shows `PINGS_BUTTON.blocked`.
- [ ] **Step 2:** Run it. Expected: FAIL (no `strip` prop).
- [ ] **Step 3: Implement** the prop.
- [ ] **Step 4:** Run the file. Expected: PASS, old tests included.

### Task 3: Words and the header (D170, D172, D173)

**Files:** Create `src/content/profile.ts`, `src/ui/screen-header.tsx`.

**Interfaces:**
- Produces:

```ts
export const PROFILE = {
  title: "You",
  open: (name: string) => `${name}, your profile`,
  newGame: "New game",
  album: "Card album",
  albumNote: "8 cards",
  rules: "How to play",
  rulesNote: "The rules",
  addToHome: "Add to home screen",
  back: "Back",
} as const

export const CARD_LINES: Record<PowerKind, string> = {
  poda: "Skips the next player",
  thirumbu: "Turns play around",
  konjo: "Next player draws 2",
  kovam: "Next turn: numbers only",
  "rainbow-da": "Choose the colour",
  neraiya: "Choose the colour; next player draws 4",
  "addi-venuma": "Bounces a pile back, or makes the next player draw 1",
  unmaiya: "Calls a +4 bluff",
}

export const RULES: readonly { title: string; text: string }[] = [
  { title: "Match it", text: "Same colour, number or symbol. No match? Draw one." },
  { title: "Stack it", text: "Answer a +2 with a +2 or +4, a +4 with a +4, or take the whole pile." },
  { title: "Bounce it", text: "Addi venuma sends the pile back to whoever sent it." },
  { title: "Call it", text: "Down to one card? Tap Onnu! before someone catches you." },
  { title: "Win it", text: "Empty your hand first." },
]
```

`PowerKind` is `Exclude<Card["kind"], "number">` from `@onnu/rules`.
`ScreenHeader({ title, onBack }: { title: string; onBack: () => void })`: a round button with `aria-label={PROFILE.back}` and `data-testid="back"`, then an `h1`.

- [ ] **Step 1:** Write both files. They are tested through Tasks 5 and 6.

### Task 4: The new Home (D167, D168)

**Files:** Rewrite `src/screens/home-screen.tsx`; modify `src/styles/home.css`; create `test/home-screen.test.tsx`.

**Interfaces:**
- Produces: `HomeScreen({ me, newRoom, onRoom, onUnknownToken, onProfile, games, pings })`. `onLinkDevice` is gone. Test ids: `home`, `open-profile`, `new-room` (kept for `e2e/`), `place-scene`.

- [ ] **Step 1: Write the failing tests** `describe("D167 home")`:
  - renders `place-scene`, `games`, `pings` and the button `new-room` with text `PROFILE.newGame`; the sheet's order is pings, games, New game;
  - `getByRole("button", { name: PROFILE.open("Player A") })` calls `onProfile`;
  - no `link-device-open` on Home;
  - a `newRoom` that answers `try_again` shows an alert (as today).
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement.** `<main class="home">` holds `<PlaceScene place band shape />` (from `useSceneClock()` and `useSceneShape()`), a `header` with the `Onnu` tag and the avatar button (46 px), and `<section class="home-sheet">` with `{pings}`, `{games}`, the error line and New game.
- [ ] **Step 4: Style.** Match `home-looks.html` A and `home-laptop.html` L1. `.home` is `position: relative; isolation: isolate; height: 100dvh; overflow: hidden`; the scene sits at `z-index: -1` as `table.css:17` does. Phone: the sheet is at the bottom, `max-height: 70dvh`, a column whose `.your-games` has `min-height: 0; overflow-y: auto`, so New game never leaves the screen. Above 700 px: the sheet is a 340 px panel on the right, full height, New game at its foot, and the header's avatar sits above it.
- [ ] **Step 5:** Run the test. Expected: PASS.

### Task 5: The profile (D170)

**Files:** Create `src/screens/profile-screen.tsx`, `src/styles/profile.css`, `test/profile-screen.test.tsx`; import the css in `src/main.tsx`.

**Interfaces:**
- Consumes: `ALBUM_PATH`, `RULES_PATH`, `PROFILE`, `ScreenHeader`.
- Produces: `ProfileScreen({ me, onBack, onOpen, onLinkDevice, onAddToHome, pings }: { me: Me; onBack: () => void; onOpen: (path: string) => void; onLinkDevice: () => void; onAddToHome: (() => void) | null; pings: ReactNode })`.

- [ ] **Step 1: Write the failing tests** `describe("D170 profile")`:
  - shows the name, and exactly two tiles: `PROFILE.album` calls `onOpen("/me/album")`, `PROFILE.rules` calls `onOpen("/me/rules")`;
  - `link-device-open` calls `onLinkDevice`;
  - `add-to-home` is shown with a function and absent when `onAddToHome` is null.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement** to `profile-layouts.html` 3: header, avatar (92 px) and name, a two-column tile grid, then one bordered list: `{pings}`, Link a device (`LINKING.linkDevice`), Add to home screen. The album tile's art is two real small cards; the rules tile's is a large "?".
- [ ] **Step 4:** Run the test. Expected: PASS.

### Task 6: Card album and How to play (D172, D173)

**Files:** Create `src/screens/card-album-screen.tsx`, `src/screens/how-to-play-screen.tsx`, `test/profile-pages.test.tsx`.

**Interfaces:**
- Produces: `CardAlbumScreen({ onBack })`, `HowToPlayScreen({ onBack })`.

- [ ] **Step 1: Write the failing tests:**
  - `describe("D172 card album")`: eight `role="img"` cards, labelled Red Poda, Blue Thirumbu, Green Konjo, Yellow Kovam, Rainbow da, Neraiya, Addi venuma, Unmaiya? (from `cardLabel`), and every `CARD_LINES` value on screen;
  - `describe("D173 how to play")`: the five `RULES` titles in order;
  - both call `onBack` from the `back` button.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement.** The album's cards are a constant list of `Card` values with ids `album-<kind>`; three to a row.
- [ ] **Step 4:** Run the test. Expected: PASS.

### Task 7: Wire it up

**Files:** Create `src/signed-in.tsx`; modify `src/app.tsx`, `test/app.test.tsx`.

**Interfaces:**
- Produces: `SignedIn({ route, token, me, platform, fetchFn, onUnknownToken, onShowSteps })`. It owns the `showLink` state and renders Room, Link a device, Home, the profile, the album or the rules.

- [ ] **Step 1: Change and add tests.** The test "a known token shows home with the player's name" now expects `findByRole("button", { name: PROFILE.open("Player A") })`. Add:
  - a known token at `/me` shows the profile and the address stays `/me`;
  - no token at `/me`: the identity screen, and the address stays `/me`;
  - from Home, `open-profile` then `link-device-open` shows `link-device`, and its back returns to the profile.
- [ ] **Step 2:** Run `test/app.test.tsx`. Expected: the new tests fail.
- [ ] **Step 3: Implement.** Move the `"ready"` branch of `app.tsx` into `signed-in.tsx`. Home gets `pings` with `strip`; the profile gets it without. `onAddToHome` is `platform.standalone ? null : onShowSteps`. Back buttons call `goBack(HOME_PATH)` from the profile and `goBack(ME_PATH)` from its screens.
- [ ] **Step 4:** `pnpm --filter @onnu/web test`. Expected: all pass.

### Task 8: Look, check, record

- [ ] **Step 1:** Screenshot Home, profile, album and rules at 360 × 640, 390 × 844 and 1280 × 720 against a local build with a throwaway script, with 0, 3 and 20 games on Home. Look at each beside its mockup, then show Joshua.
- [ ] **Step 2:** Add phone checklist rows: **HP1** Home shows today's place behind the sheet and scrolls smoothly (Q34). **HP2** the avatar opens the profile; Android's Back returns to Home. **HP3** the strip turns pings on and disappears; the profile shows "Pings on". **HP4** Card album and How to play read well.
- [ ] **Step 3:** `pnpm check`, then `pnpm e2e`. Show both outputs.
- [ ] **Step 4:** Commit when Joshua says yes: `feat(web): Home as today's place, and a profile page (A45 Part 1, D167-D173)`.

---

## Added 10 Dec 2026: A47 (D187–D191), same branch and commit

Joshua's changes after seeing the screenshots. Test first, as above. Mockups: `docs/mockups/home/phone-sheet-options.png` (B) and `all-games.png` (button 2, page X).

### Task 9: Link a device has an address (D191)

- `src/route.ts`: route `{ name: "device" }`, `LINK_DEVICE_PATH = "/me/link"`.
- `src/signed-in.tsx`: the `showLink` state goes; the profile navigates there; its back is `goBack(ME_PATH)`.
- Tests: the path parses; from the profile it opens, and both Back buttons return to the profile.

### Task 10: Notifications (D189)

- `src/content/pings.ts`: the three `PINGS_BUTTON` strings.
- Test: the strings, pinned under D189.

### Task 11: Next game on Home, all games on `/games` (D187, D188)

- `src/screens/your-games.tsx`: takes `onAll?: () => void`. When given and there are three or more games, it shows the first and the "All games" button.
- `src/content/profile.ts`: `allGames(total, moreYourTurn)`.
- `src/ui/new-game-button.tsx` (create): the button and its error line, moved from Home.
- `src/screens/games-screen.tsx` (create), route `{ name: "games" }`, `GAMES_PATH = "/games"`.
- `src/signed-in.tsx`: Home passes `onAll` on a phone only (`PHONE_QUERY`).
- Tests: 1, 2, 3 and 20 games; the count of your turns, and none; no `onAll` lists all; `/games` shows every row, New game and Back.

### Task 12: The install row (D190)

- `src/install-prompt.ts` (create): holds the browser's `beforeinstallprompt` event, started in `main.tsx` before the first render.
- `src/platform.ts`: `promptInstall(): Promise<boolean>`, false when the browser offered nothing.
- `src/content/install-steps.ts`: the "Install Onnu" title and three steps.
- `src/screens/install-steps-screen.tsx`: the other-browser form.
- Tests: iOS shows Safari's steps; an offered prompt is opened once and no screen shows; no prompt shows the written steps.

### Task 13: Check and record

- Screenshots again at the three sizes; phone checklist rows HP5 (All games, then Back) and HP6 (install row on the S23), HP3 reworded.
- `pnpm check`, `pnpm e2e`, one reviewer on the new changes. Commit when Joshua says yes.
