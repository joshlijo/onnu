// D58, D228, D229: the eight animals, each a little character on its own muted disc.
import { bear } from "./art/bear"
import { bunny } from "./art/bunny"
import { cat } from "./art/cat"
import { dog } from "./art/dog"
import { fox } from "./art/fox"
import { frog } from "./art/frog"
import { owl } from "./art/owl"
import { panda } from "./art/panda"
import type { Character } from "./character"

export const AVATAR_IDS = ["cat", "dog", "fox", "owl", "frog", "bear", "bunny", "panda"] as const

export type AvatarId = (typeof AVATAR_IDS)[number]

export const INK = "#3a2d57"

export const AVATAR_ART: Record<AvatarId, Character> = {
  cat,
  dog,
  fox,
  owl,
  frog,
  bear,
  bunny,
  panda,
}
