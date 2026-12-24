import { describe, it, expect } from 'vitest';
import { INITIAL_HEADER_SCROLL, nextHeaderScroll } from './headerVisibility.js';

const MAX_Y = 1000;

function scrollThrough(positions: number[], start = INITIAL_HEADER_SCROLL) {
  return positions.reduce((state, y) => nextHeaderScroll(state, y, MAX_Y), start);
}

describe('nextHeaderScroll', () => {
  it('hides on a slow downward scroll made of small steps', () => {
    expect(scrollThrough([3, 6]).hidden).toBe(false);
    expect(scrollThrough([3, 6, 9]).hidden).toBe(true);
  });

  it('shows on a slow upward scroll away from the top', () => {
    const hidden = scrollThrough([100, 200]);
    expect(hidden.hidden).toBe(true);
    expect(scrollThrough([197, 194], hidden).hidden).toBe(true);
    expect(scrollThrough([197, 194, 191], hidden).hidden).toBe(false);
  });

  it('ignores jitter that keeps reversing direction', () => {
    expect(scrollThrough([4, 1, 5, 2, 6, 3]).hidden).toBe(false);
  });

  it('shows at the top, even after a move below the threshold', () => {
    const hidden = scrollThrough([8]);
    expect(hidden.hidden).toBe(true);
    expect(scrollThrough([4, 0], hidden).hidden).toBe(false);
  });

  it('does not count the pull-to-refresh bounce as a downward scroll', () => {
    expect(scrollThrough([-80, -40, 0, 2]).hidden).toBe(false);
  });

  it('stays hidden through the bounce at the end of the list', () => {
    expect(scrollThrough([900, 1000, 1060, 1030, 1000]).hidden).toBe(true);
  });
});
