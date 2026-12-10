import { useId, type ReactNode } from "react"
import type { NoticeView } from "@onnu/rules"
import { KovamFace } from "../cards/faces/kovam"
import { NOTICE_HEADINGS, pickedUp, WORDS } from "../content/words"

type Props = { notice: NoticeView; locked: boolean; onOk: () => void }

// D198: why cards just arrived, over a shaded table until you tap OK.
export function NoticeCard({ notice, locked, onOk }: Props): ReactNode {
  const heading = useId()
  return (
    <>
      <div className="table-shade" />
      <div className="picker notice" role="dialog" aria-labelledby={heading} data-testid="notice">
        <svg className="notice-face" viewBox="0 0 100 100" aria-hidden="true">
          <KovamFace ink="var(--ink)" tint="#ffffff" />
        </svg>
        <h2 id={heading}>{NOTICE_HEADINGS[notice.reason]}</h2>
        <p>{pickedUp(notice.count)}</p>
        <button
          type="button"
          className="button take"
          disabled={locked}
          onClick={onOk}
          data-testid="notice-ok"
        >
          {WORDS.ok}
        </button>
      </div>
    </>
  )
}
