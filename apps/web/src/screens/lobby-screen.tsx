import { useState, type ReactNode } from "react"
import { MIN_PLAYERS, type RoomRules } from "@onnu/rules"
import type { ClientFrame, Me, MemberSummary, RoomFrame } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { CornerMenu } from "../ui/corner-menu"
import { PresenceDot } from "../ui/presence-dot"

const AVATAR_SIZE = 40
const CATCH_PENALTIES = [2, 4] as const
const COPY_LABEL = { idle: "Copy link", copied: "Copied", failed: "Can't copy here" } as const

type Props = {
  room: RoomFrame
  me: Me
  send: (frame: ClientFrame) => void
  pending: boolean
  // D72: the pings button, built by App.
  pings?: ReactNode
}

function MemberList({
  members,
  hostId,
  testId,
}: {
  members: MemberSummary[]
  hostId: string
  testId: string
}): ReactNode {
  return (
    <ul className="members" data-testid={testId}>
      {members.map((member) => (
        <li key={member.id} className="member">
          <span className="avatar-spot">
            <Avatar
              id={member.avatar}
              size={AVATAR_SIZE}
              mood={member.here ? "waiting" : "asleep"}
            />
            <PresenceDot here={member.here} />
          </span>
          <span>{member.name}</span>
          {member.id === hostId ? (
            <span className="tag" data-testid="host-mark">
              Host
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function RulesPanel({
  rules,
  editable,
  onChange,
}: {
  rules: RoomRules
  editable: boolean
  onChange: (rules: RoomRules) => void
}): ReactNode {
  return (
    <fieldset className="rules">
      <legend>Rules</legend>
      <label>
        <input
          type="checkbox"
          checked={rules.stacking}
          onChange={() => {
            onChange({ ...rules, stacking: !rules.stacking })
          }}
          data-testid="rule-stacking"
          disabled={!editable}
        />
        Stacking
      </label>
      <span>Catch penalty</span>
      {CATCH_PENALTIES.map((penalty) => (
        <label key={penalty}>
          <input
            type="radio"
            name="catch-penalty"
            checked={rules.catchPenalty === penalty}
            onChange={() => {
              onChange({ ...rules, catchPenalty: penalty })
            }}
            data-testid={`rule-catch-${String(penalty)}`}
            disabled={!editable}
          />
          {penalty} cards
        </label>
      ))}
      <label>
        <input
          type="checkbox"
          checked={rules.signatureCards}
          onChange={() => {
            onChange({ ...rules, signatureCards: !rules.signatureCards })
          }}
          data-testid="rule-signature"
          disabled={!editable}
        />
        Signature cards
      </label>
    </fieldset>
  )
}

// D11, D43: seats, the waiting list, the host's rules and Start.
export function LobbyScreen({ room, me, send, pending, pings }: Props): ReactNode {
  const isHost = room.hostId === me.id
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle")

  // The clipboard API is missing on plain http (a phone on the LAN) and may refuse.
  async function copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopy("copied")
    } catch {
      setCopy("failed")
    }
  }

  return (
    <main className="screen" data-testid="lobby">
      <CornerMenu />
      <section className="panel">
        <h1>Lobby</h1>
        <MemberList members={room.seats} hostId={room.hostId} testId="seats" />
        {room.waiting.length === 0 ? null : (
          <>
            <h2>Waiting</h2>
            <MemberList members={room.waiting} hostId={room.hostId} testId="waiting" />
          </>
        )}
        <button
          type="button"
          className="button"
          onClick={() => {
            void copyLink()
          }}
          data-testid="copy-link"
        >
          {COPY_LABEL[copy]}
        </button>
        <RulesPanel
          rules={room.rules}
          editable={isHost && !pending}
          onChange={(rules) => {
            send({ type: "set-rules", rules })
          }}
        />
        {isHost ? (
          <button
            type="button"
            className="button"
            disabled={pending || room.seats.length < MIN_PLAYERS}
            onClick={() => {
              send({ type: "start" })
            }}
            data-testid="start"
          >
            Start
          </button>
        ) : null}
        {pings}
      </section>
    </main>
  )
}
