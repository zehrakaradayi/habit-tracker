/**
 * Shared spacing/radius scale. New UI should reach for these instead of ad-hoc
 * numbers so cards, chips and buttons stay visually consistent.
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  /** small chips, dots */
  xs: 4,
  /** compact controls: stepper buttons, small icon buttons */
  sm: 8,
  /** inputs, chips, buttons */
  md: 10,
  /** primary buttons */
  lg: 12,
  /** cards */
  xl: 16,
  /** fully rounded pills/badges */
  pill: 999,
} as const;
