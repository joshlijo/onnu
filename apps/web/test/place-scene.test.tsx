import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { PLACE_IDS, type PlaceId } from "../src/scene/place-id"
import { PlaceScene } from "../src/scene/place-scene"
import type { TimeOfDay } from "../src/scene/time-of-day"

const TIMES: readonly TimeOfDay[] = ["dawn", "day", "golden", "night"]
const NIGHT_LIGHT_PLACES: readonly PlaceId[] = ["lighthouse", "backwater", "jungle-elephant"]

describe("D105 D106 each place at each time", () => {
  for (const placeId of PLACE_IDS) {
    for (const time of TIMES) {
      for (const variant of ["table", "thumb"] as const) {
        it(`${placeId} at ${time} (${variant}) draws its landmark flat`, () => {
          const { container } = render(
            <PlaceScene placeId={placeId} time={time} variant={variant} />
          )
          expect(screen.getAllByTestId(`landmark-${placeId}`)).toHaveLength(1)
          expect(screen.getByTestId("backdrop")).toBeDefined()
          const place = screen.getByTestId("place")
          expect(place.getAttribute("data-place")).toBe(placeId)
          expect(place.getAttribute("data-time")).toBe(time)
          expect(container.innerHTML).not.toMatch(/gradient|pattern/i)
        })
      }
    }
  }

  it("the sun shows by day and the moon at night", () => {
    const { rerender } = render(<PlaceScene placeId="palms" time="dawn" variant="table" />)
    expect(screen.getByTestId("sun")).toBeDefined()
    expect(screen.queryByTestId("moon")).toBeNull()
    rerender(<PlaceScene placeId="palms" time="night" variant="table" />)
    expect(screen.getByTestId("moon")).toBeDefined()
    expect(screen.queryByTestId("sun")).toBeNull()
  })

  for (const placeId of NIGHT_LIGHT_PLACES) {
    it(`${placeId} lights up at night and only then`, () => {
      const { rerender } = render(<PlaceScene placeId={placeId} time="night" variant="table" />)
      expect(screen.getByTestId("night-light")).toBeDefined()
      rerender(<PlaceScene placeId={placeId} time="day" variant="table" />)
      expect(screen.queryByTestId("night-light")).toBeNull()
    })
  }

  it("the elephant sleeps with z z at night and not by day", () => {
    const { rerender } = render(
      <PlaceScene placeId="jungle-elephant" time="night" variant="table" />
    )
    expect(screen.getByTestId("sleep-z").textContent).toBe(WORDS.sleeping)
    rerender(<PlaceScene placeId="jungle-elephant" time="golden" variant="table" />)
    expect(screen.queryByTestId("sleep-z")).toBeNull()
  })
})
