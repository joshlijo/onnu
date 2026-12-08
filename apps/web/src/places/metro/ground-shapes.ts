// The numbers of the viaduct, the hedge, the road and the lamps, wide (p5.js mtWide) and tall
// (metro-tall-four.js); the same drawing, only the numbers differ.

export type GroundShape = {
  width: number
  deckY: number
  deckHeight: number
  pillarFrom: number
  pillarStep: number
  pillarHalf: number
  pillarFootHalf: number
  capHalf: number
  capFootHalf: number
  capDepth: number
  pillarTop: number
  pillarFoot: number
  hedge: {
    farFrom: number
    farStep: number
    farRadius: readonly [number, number]
    farY: readonly [number, number]
    nearFrom: number
    nearStep: number
    nearRadius: readonly [number, number]
    nearY: readonly [number, number]
    seedShift: number
    flowers: number
    flowerY: readonly [number, number]
    end: number
  }
  roadY: number
  roadHeight: number
  roadLineY: number
  roadDash: string
  lampCount: number
  lampStep: number
  lampFrom: number
  lampY: number
  carCount: number
  carFrom: number
  carStep: number
  carY: number
  carWidth: number
  shadeHeight: number
}

export const WIDE_GROUND: GroundShape = {
  width: 1600,
  deckY: 560,
  deckHeight: 22,
  pillarFrom: 140,
  pillarStep: 300,
  pillarHalf: 26,
  pillarFootHalf: 16,
  capHalf: 48,
  capFootHalf: 26,
  capDepth: 58,
  pillarTop: 582,
  pillarFoot: 900,
  hedge: {
    farFrom: -40,
    farStep: 44,
    farRadius: [48, 30],
    farY: [770, 20],
    nearFrom: -20,
    nearStep: 38,
    nearRadius: [40, 24],
    nearY: [812, 14],
    seedShift: 0,
    flowers: 26,
    flowerY: [770, 60],
    end: 1680,
  },
  roadY: 858,
  roadHeight: 42,
  roadLineY: 880,
  roadDash: "60 40",
  lampCount: 14,
  lampStep: 115,
  lampFrom: 60,
  lampY: 560,
  carCount: 8,
  carFrom: 100,
  carStep: 190,
  carY: 874,
  carWidth: 22,
  shadeHeight: 28,
}

export const TALL_GROUND: GroundShape = {
  width: 390,
  deckY: 530,
  deckHeight: 22,
  pillarFrom: 60,
  pillarStep: 130,
  pillarHalf: 16,
  pillarFootHalf: 12,
  capHalf: 34,
  capFootHalf: 18,
  capDepth: 40,
  pillarTop: 552,
  pillarFoot: 844,
  hedge: {
    farFrom: -30,
    farStep: 36,
    farRadius: [40, 22],
    farY: [660, 14],
    nearFrom: -20,
    nearStep: 34,
    nearRadius: [36, 20],
    nearY: [700, 12],
    seedShift: 40,
    flowers: 12,
    flowerY: [640, 60],
    end: 430,
  },
  roadY: 770,
  roadHeight: 74,
  roadLineY: 800,
  roadDash: "40 30",
  lampCount: 8,
  lampStep: 50,
  lampFrom: 24,
  lampY: 528,
  carCount: 4,
  carFrom: 30,
  carStep: 95,
  carY: 785,
  carWidth: 18,
  shadeHeight: 22,
}
