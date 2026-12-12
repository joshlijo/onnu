import type { ReactNode } from "react"
import type { Me, Score } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { Avatar } from "../avatars/avatar"
import { SCORE } from "../content/score"
import { Tile } from "../ui/tile"
import { useScore, type ScoreState } from "./use-score"

const AVATAR_SIZE = 44
const PAIR_SIZE = 2
// "12:10" still fits at the tile's full size.
const LONGEST_AT_FULL_SIZE = 5

type Props = {
  me: Me
  load: () => Promise<ApiResult<Score>>
  onOpen: () => void
  onUnknownToken: () => void
}

type Face = { art: ReactNode; note: string; spoken?: string }

// An id no avatar has draws an empty circle, for a partner you do not have.
function twoAvatars(mine: string, theirs: string | null): ReactNode {
  return (
    <>
      <Avatar id={mine} size={AVATAR_SIZE} />
      <Avatar id={theirs ?? ""} size={AVATAR_SIZE} />
    </>
  )
}

function numbers(text: string): ReactNode {
  return <span className={text.length > LONGEST_AT_FULL_SIZE ? "tile-long" : ""}>{text}</span>
}

// D216: the top card's score, or what there is to say without one.
function faceOf(state: ScoreState, me: Me): Face {
  if (state.status !== "ready") {
    return { art: twoAvatars(me.avatar, null), note: SCORE.tileWaiting }
  }
  const { cards, partnerAvatar } = state.score
  const [top] = cards
  const [you, other] = top?.players ?? []
  if (top === undefined || you === undefined || other === undefined) {
    return { art: twoAvatars(me.avatar, partnerAvatar), note: SCORE.tileNone }
  }
  if (top.players.length > PAIR_SIZE) {
    return {
      art: numbers(String(you.wins)),
      note: SCORE.tileYourWins,
      spoken: String(you.wins),
    }
  }
  return {
    art: numbers(`${String(you.wins)}:${String(other.wins)}`),
    note: SCORE.tileWith(other.name),
    spoken: SCORE.tileSpoken(you.wins, other.wins),
  }
}

export function ScoreTile({ me, load, onOpen, onUnknownToken }: Props): ReactNode {
  const { art, note, spoken } = faceOf(useScore(load, onUnknownToken), me)
  return (
    <Tile
      name={SCORE.title}
      note={note}
      tone="tile-score"
      art={art}
      spoken={spoken}
      onOpen={onOpen}
    />
  )
}
