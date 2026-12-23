export const levels = [
  {
    name: "Reef Calibration",
    supply: 12,
    target: 0.6,
    hold: 2,
    barriers: [],
    tide: false,
    instructions: "Set the wiper near 60% and hold it steady.",
  },
  {
    name: "Calcifying Tide",
    supply: 12,
    target: 0.35,
    hold: 3,
    barriers: [
      { x: 320, y: 180, w: 40, h: 90, dx: 70 },
      { x: 620, y: 300, w: 40, h: 90, dx: -65 },
    ],
    tide: true,
    instructions: "Match 35% while timing the tide barriers.",
  },
];
