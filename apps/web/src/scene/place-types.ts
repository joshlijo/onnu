import type { TimeOfDay } from "./time-of-day"

export type ScenePalette = { sky: string; far: string; near: string; ink: string }

export type SceneVariant = "table" | "thumb"

export type PlaceArtProps = { time: TimeOfDay; variant: SceneVariant }
