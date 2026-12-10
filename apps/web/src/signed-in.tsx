import { useSyncExternalStore, type ReactNode } from "react"
import type { Me } from "@onnu/protocol"
import { createRoom, readGames, saveMe } from "./api"
import { PHONE_QUERY } from "./places/scene-shape"
import { useMediaQuery } from "./places/use-media-query"
import type { PushPlatform } from "./platform"
import {
  GAMES_PATH,
  goBack,
  HOME_PATH,
  LINK_DEVICE_PATH,
  ME_PATH,
  navigate,
  roomPath,
  SCORE_PATH,
  type Route,
} from "./route"
import { CardAlbumScreen } from "./screens/card-album-screen"
import { EditScreen } from "./screens/edit-screen"
import { GamesScreen } from "./screens/games-screen"
import { HomeScreen } from "./screens/home-screen"
import { HowToPlayScreen } from "./screens/how-to-play-screen"
import { LinkDeviceScreen } from "./screens/link-device-screen"
import { NoteScreen } from "./screens/note-screen"
import { ProfileScreen } from "./screens/profile-screen"
import { RoomRoute } from "./screens/room-screen"
import { ScoreScreen } from "./screens/score-screen"
import { YourGames } from "./screens/your-games"
import { readScore } from "./score/score-api"
import { ScoreTile } from "./score/score-tile"
import { PingsButton } from "./ui/pings-button"

type Props = {
  route: Route
  token: string
  me: Me
  platform: PushPlatform
  fetchFn: typeof fetch
  onUnknownToken: () => void
  // D174: you, after an edit.
  onMe: (me: Me) => void
  // D75: opens the add-to-home-screen steps over whatever is showing.
  onShowSteps: () => void
}

const toRoom = (roomId: string): void => {
  navigate(roomPath(roomId))
}

const backToProfile = (): void => {
  goBack(ME_PATH)
}

// Which screen a player with a name sees at this address.
export function SignedIn({
  route,
  token,
  me,
  platform,
  fetchFn,
  onUnknownToken,
  onShowSteps,
  onMe,
}: Props): ReactNode {
  const phone = useMediaQuery(PHONE_QUERY)
  const installed = useSyncExternalStore(platform.install.subscribe, platform.install.installed)

  const yourGames = (onAll?: () => void): ReactNode => (
    <YourGames
      load={() => readGames(token, fetchFn)}
      onRoom={toRoom}
      onUnknownToken={onUnknownToken}
      pair={me.pair}
      {...(onAll === undefined ? {} : { onAll })}
    />
  )
  const newGame = {
    newRoom: () => createRoom(token, fetchFn),
    onRoom: toRoom,
    onUnknownToken,
  }

  const loadScore = () => readScore(token, fetchFn)

  // D190: the browser's own install box where there is one, written steps where not.
  async function addToHome(): Promise<void> {
    if (platform.ios || !(await platform.install.prompt())) onShowSteps()
  }

  const pings = (strip: boolean): ReactNode => (
    <PingsButton
      token={token}
      platform={platform}
      fetchFn={fetchFn}
      onInstall={onShowSteps}
      strip={strip}
    />
  )

  switch (route.name) {
    case "room":
      return (
        <RoomRoute
          roomId={route.roomId}
          token={token}
          me={me}
          onUnknownToken={onUnknownToken}
          pings={pings(false)}
        />
      )
    case "me":
      return (
        <ProfileScreen
          me={me}
          onBack={() => {
            goBack(HOME_PATH)
          }}
          onOpen={navigate}
          onLinkDevice={() => {
            navigate(LINK_DEVICE_PATH)
          }}
          onAddToHome={platform.standalone || installed ? null : () => void addToHome()}
          pings={pings(false)}
          scoreTile={
            <ScoreTile
              me={me}
              load={loadScore}
              onOpen={() => {
                navigate(SCORE_PATH)
              }}
              onUnknownToken={onUnknownToken}
            />
          }
        />
      )
    case "edit":
      return (
        <EditScreen
          me={me}
          save={(change) => saveMe(token, change, fetchFn)}
          onSaved={(saved) => {
            onMe(saved)
            backToProfile()
          }}
          onBack={backToProfile}
          onUnknownToken={onUnknownToken}
        />
      )
    case "note":
      return <NoteScreen hasNote={me.pair?.hasNote === true} onBack={backToProfile} />
    case "device":
      return <LinkDeviceScreen token={token} fetchFn={fetchFn} onBack={backToProfile} />
    case "score":
      return (
        <ScoreScreen
          pair={me.pair}
          load={loadScore}
          onBack={backToProfile}
          onUnknownToken={onUnknownToken}
        />
      )
    case "album":
      return <CardAlbumScreen onBack={backToProfile} />
    case "rules":
      return <HowToPlayScreen onBack={backToProfile} />
    case "games":
      return (
        <GamesScreen
          {...newGame}
          onBack={() => {
            goBack(HOME_PATH)
          }}
          games={yourGames()}
        />
      )
    default:
      return (
        <HomeScreen
          {...newGame}
          me={me}
          onProfile={() => {
            navigate(ME_PATH)
          }}
          games={yourGames(
            phone
              ? () => {
                  navigate(GAMES_PATH)
                }
              : undefined
          )}
          pings={pings(true)}
        />
      )
  }
}
