// Travel in one direction before the header reacts, so a tap or finger jitter
// doesn't toggle it.
const SCROLL_THRESHOLD = 6;

export interface HeaderScrollState {
  hidden: boolean;
  lastY: number;
  /** Signed distance scrolled since the last change of direction. */
  travel: number;
}

export const INITIAL_HEADER_SCROLL: HeaderScrollState = {
  hidden: false,
  lastY: 0,
  travel: 0,
};

/**
 * Computes auto-hiding header visibility for a new scroll offset: hidden after
 * scrolling down, shown after scrolling up or at the top.
 *
 * `maxY` is the furthest offset without overscroll. Offsets are clamped to it
 * so the bounce at either end of the list doesn't count as scrolling.
 */
export function nextHeaderScroll(
  state: HeaderScrollState,
  offsetY: number,
  maxY: number
): HeaderScrollState {
  const y = Math.max(0, Math.min(offsetY, maxY));
  if (y === 0) {
    return INITIAL_HEADER_SCROLL;
  }

  const delta = y - state.lastY;
  const reversed = delta * state.travel < 0;
  const travel = reversed ? delta : state.travel + delta;

  let { hidden } = state;
  if (travel > SCROLL_THRESHOLD) {
    hidden = true;
  } else if (travel < -SCROLL_THRESHOLD) {
    hidden = false;
  }

  return { hidden, lastY: y, travel };
}
