import type { Page } from "@playwright/test"

export type TurnResult = "played" | "drew" | "took" | "none"

const ANSWER_TIMEOUT_MS = 10_000

async function seqOf(page: Page): Promise<number> {
  return Number(await page.getByTestId("table").getAttribute("data-seq"))
}

// Waits for the server's answer: a state with a higher seq than before the click.
async function waitForAnswer(page: Page, before: number): Promise<void> {
  await page.waitForFunction(
    (seq) =>
      Number(document.querySelector("[data-testid='table']")?.getAttribute("data-seq")) > seq,
    before,
    { timeout: ANSWER_TIMEOUT_MS }
  )
}

async function clickAndWait(page: Page, click: () => Promise<void>): Promise<void> {
  const before = await seqOf(page)
  await click()
  await waitForAnswer(page, before)
}

const DEALING = "[data-dealing='true']"
// A spot on the table's left edge that holds nothing a tap could press.
const EMPTY_SPOT = { x: 4, y: 300 }
// D279: in a big hand the next card covers a card's middle, so a tap goes to its left side.
const VISIBLE_SIDE = { x: 24, y: 60 }

// D114: a tap anywhere on the table finishes the deal; the hand cannot be played until it does.
// The table is on screen in the same render that starts the deal, so waiting for it is enough.
export async function skipDeal(page: Page): Promise<void> {
  const table = page.getByTestId("table")
  await table.waitFor()
  if ((await page.locator(DEALING).count()) === 0) return
  await table.click({ position: EMPTY_SPOT })
  await page.locator(DEALING).waitFor({ state: "detached" })
}

// D57, D206: the pop-ups a play opens. A wild that wins asks no colour (D208), and a Kovam
// with nothing to spare throws nothing (D204).
async function answerPickers(page: Page): Promise<void> {
  const colours = page.getByTestId("colour-picker")
  if (await colours.isVisible()) await colours.getByRole("button").first().click()
  const thrower = page.getByTestId("throw-picker")
  if (await thrower.isVisible()) {
    await thrower.locator(".thrower-card").first().click()
    await thrower.getByTestId("throw-confirm").click()
  }
}

// D198: a notice covers the table until it is read.
async function readNotices(page: Page): Promise<void> {
  const ok = page.getByTestId("notice-ok")
  while (await ok.isVisible()) {
    await clickAndWait(page, () => ok.click())
  }
}

// D54: plays what the UI offers on this page's turn, once new cards have landed. Notices are
// read first, then waiting cards are taken (D197), else the first raised card is played;
// otherwise Take stack; otherwise Draw. After a play, the last-card call if it shows (D7).
export async function playTurn(page: Page): Promise<TurnResult> {
  // D116: a card just drawn is hidden (and cannot be tapped) until its back lands; looking
  // before then finds nothing to do. D224: a notice opens only then, so it is read after.
  await page.waitForFunction(() => document.querySelector(".hand-card.arriving") === null)
  await readNotices(page)
  const forced = page.getByTestId("take")
  if ((await forced.count()) > 0 && (await forced.isEnabled())) {
    await clickAndWait(page, () => forced.click())
    return "took"
  }
  const card = page.getByTestId("hand").locator("button:enabled").first()
  if ((await card.count()) > 0) {
    await clickAndWait(page, async () => {
      await card.click({ position: VISIBLE_SIDE })
      await answerPickers(page)
    })
    const call = page.getByTestId("call-last-card")
    if (await call.isVisible()) {
      await clickAndWait(page, () => call.click())
    }
    return "played"
  }
  const take = page.getByTestId("take-stack")
  if ((await take.count()) > 0 && (await take.isEnabled())) {
    await clickAndWait(page, () => take.click())
    return "took"
  }
  const draw = page.getByTestId("draw")
  if ((await draw.count()) > 0 && (await draw.isEnabled())) {
    await clickAndWait(page, () => draw.click())
    return "drew"
  }
  return "none"
}
