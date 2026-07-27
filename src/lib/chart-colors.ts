// Validated data-viz tokens (see dataviz skill: references/palette.md).
// Categorical order and status steps are fixed — never re-themed per chart.
export const chartColors = {
  gridline: '#e1e0d9',
  axis: '#c3c2b7',
  mutedText: '#898781',
  categorical: [
    '#2a78d6', // 1 blue
    '#eb6834', // 2 orange
    '#1baf7a', // 3 aqua
    '#eda100', // 4 yellow
    '#e87ba4', // 5 magenta
    '#008300', // 6 green
    '#4a3aa7', // 7 violet
    '#e34948', // 8 red
  ],
  status: {
    good: '#0ca30c',
    warning: '#fab219',
    serious: '#ec835a',
    critical: '#d03b3b',
  },
} as const;

export type StatusTone = keyof typeof chartColors.status;
