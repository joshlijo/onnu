import type { Page } from "@playwright/test"

export type TurnResult = "played" | "drew" | "took" | "none"

// Card ids encode the face (D29), so a wild is known before its picker opens.
const WILD_PREFIXES = ["rainbow-da-", "neraiya-", "addi-venuma-"]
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

// D54: plays what the UI offers on this page's turn. The first raised card (the first colour if
// the picker opens); otherwise Take stack; otherwise Draw. After a play, the last-card call if
// it shows (D7).
export async function playTurn(page: Page): Promise<TurnResult> {
  const card = page.getByTestId("hand").locator("button:enabled").first()
  if ((await card.count()) > 0) {
    const cardId = (await card.getAttribute("data-card-id")) ?? ""
    const wild = WILD_PREFIXES.some((prefix) => cardId.startsWith(prefix))
    await clickAndWait(page, async () => {
      await card.click()
      if (wild) await page.getByTestId("colour-picker").getByRole("button").first().click()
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
