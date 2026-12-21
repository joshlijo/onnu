import type { SpectatorView } from "@onnu/rules"

type Players = SpectatorView["players"]

// D252: the row reads in the order play reaches each player after the viewer, so whoever plays
// next is first and it flips after a Thirumbu. A spectator, or a viewer who is not seated, gets
// plain seat order. Same modulo as seatAfter in the rules package.
export function opponentsClockwise(
  players: Players,
  me: string | null,
  direction: 1 | -1
): Players {
  const start = players.findIndex((player) => player.id === me)
  if (me === null || start === -1) return players.filter((player) => player.id !== me)
  const seats = players.length
  const order: Players = []
  for (let step = 1; step < seats; step++) {
    const player = players[(((start + direction * step) % seats) + seats) % seats]
    if (player !== undefined) order.push(player)
  }
  return order
}
