import type { ReactNode } from "react"
import { COLOURS, type Colour } from "@onnu/rules"
import { COLOUR_NAME } from "../cards/card-label"
import { Doodle } from "../cards/doodles"

const DOODLE_SIZE = 28

type Props = { onPick: (colour: Colour) => void; onCancel: () => void }

// D57: one tap picks the colour and sends the move. Doodle and name, never colour alone.
export function ColourPicker({ onPick, onCancel }: Props): ReactNode {
  return (
    <div className="picker" role="dialog" aria-label="Pick a colour" data-testid="colour-picker">
      <div className="picker-colours">
        {COLOURS.map((colour) => (
          <button
            key={colour}
            type="button"
            className={`picker-colour k-${colour}`}
            onClick={() => {
              onPick(colour)
            }}
            data-testid={`colour-${colour}`}
          >
            <Doodle colour={colour} size={DOODLE_SIZE} />
            {COLOUR_NAME[colour]}
          </button>
        ))}
      </div>
      <button type="button" className="button" onClick={onCancel} data-testid="colour-cancel">
        Cancel
      </button>
    </div>
  )
}
