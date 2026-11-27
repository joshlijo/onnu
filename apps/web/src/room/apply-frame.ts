import type { ServerFrame } from "@onnu/protocol"
import type { RoomModel } from "./room-model"

const NO_STATE_SEQ = 0

// D48: pure. Room frames repeat on every hello, so each replaces the last. A state with an
// equal seq is a resync and replaces the held one; a lower seq is stale and ignored. The next
// room or state frame dismisses the error toast (D49).
export function applyFrame(model: RoomModel, frame: ServerFrame): RoomModel {
  switch (frame.type) {
    case "room":
      return { ...model, room: frame, error: null }
    case "state":
      if (frame.seq < (model.state?.seq ?? NO_STATE_SEQ)) return model
      return { ...model, state: frame, pending: false, error: null }
    case "error":
      return { ...model, error: frame, pending: false }
  }
}
