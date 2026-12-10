import type { ReactNode } from "react"
import type { Me } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { Card } from "../cards/card"
import { LINKING } from "../content/linking"
import { EDIT, PROFILE } from "../content/profile"
import { ALBUM_PATH, EDIT_PATH, NOTE_PATH, RULES_PATH } from "../route"
import { ScreenHeader } from "../ui/screen-header"

const AVATAR_SIZE = 92

type Props = {
  me: Me
  onBack: () => void
  onOpen: (path: string) => void
  onLinkDevice: () => void
  // Null inside the installed app, where there is nothing left to add.
  onAddToHome: (() => void) | null
  // D72: the pings switch, built by the caller, which knows the token and the platform.
  pings: ReactNode
}

type TileProps = { name: string; note: string; tone: string; art: ReactNode; onOpen: () => void }

function Tile({ name, note, tone, art, onOpen }: TileProps): ReactNode {
  return (
    <button type="button" className={`tile ${tone}`} onClick={onOpen}>
      {/* The picture is decoration: the tile is named by its words. */}
      <span className="tile-art" aria-hidden="true">
        {art}
      </span>
      <span>{name}</span>
      <span className="tile-note">{note}</span>
    </button>
  )
}

function SettingsRow({ label, id, onClick }: { label: string; id: string; onClick: () => void }) {
  return (
    <button type="button" className="settings-row" onClick={onClick} data-testid={id}>
      <span>{label}</span>
      <span aria-hidden="true">›</span>
    </button>
  )
}

// D170: you, then a door to each screen behind the profile, then the settings.
export function ProfileScreen({
  me,
  onBack,
  onOpen,
  onLinkDevice,
  onAddToHome,
  pings,
}: Props): ReactNode {
  return (
    <main className="profile" data-testid="profile">
      <ScreenHeader title={PROFILE.title} onBack={onBack} />
      <div className="profile-you">
        <Avatar id={me.avatar} size={AVATAR_SIZE} />
        <div className="profile-name">
          <h2>{me.name}</h2>
          <button
            type="button"
            className="edit-button"
            onClick={() => {
              onOpen(EDIT_PATH)
            }}
            data-testid="edit-me"
          >
            {EDIT.open}
          </button>
        </div>
        {me.pair === null ? null : (
          <p className="pet-line" data-testid="pet-line">
            {PROFILE.petLine(me.pair.youCall, me.pair.theyCall)}
          </p>
        )}
      </div>
      <div className="tiles" data-testid="tiles">
        {me.pair?.hasNote === true ? (
          <Tile
            name={PROFILE.note}
            note={PROFILE.noteNote}
            tone="tile-letter"
            art={<span className="mini-letter" />}
            onOpen={() => {
              onOpen(NOTE_PATH)
            }}
          />
        ) : null}
        <Tile
          name={PROFILE.album}
          note={PROFILE.albumNote}
          tone="tile-album"
          art={
            <>
              <Card card={{ id: "tile-neraiya", kind: "neraiya" }} size="small" />
              <Card card={{ id: "tile-rainbow", kind: "rainbow-da" }} size="small" />
            </>
          }
          onOpen={() => {
            onOpen(ALBUM_PATH)
          }}
        />
        <Tile
          name={PROFILE.rules}
          note={PROFILE.rulesNote}
          tone="tile-rules"
          art="?"
          onOpen={() => {
            onOpen(RULES_PATH)
          }}
        />
      </div>
      <div className="settings-list">
        {pings}
        <SettingsRow label={LINKING.linkDevice} id="link-device-open" onClick={onLinkDevice} />
        {onAddToHome === null ? null : (
          <SettingsRow label={PROFILE.addToHome} id="add-to-home" onClick={onAddToHome} />
        )}
      </div>
    </main>
  )
}
