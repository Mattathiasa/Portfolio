// Head-to-head ranking by binary insertion.
//
// Asks the minimum number of "which of these two is better?" questions needed
// to place every item in a total order: 5 questions for 4 items, 22 for 10.
// Pure and state-machine shaped — `answer()` returns a brand-new state, so the
// UI can keep a history array and make Undo a pop().

export interface DuelState<T> {
  /** Settled order, best first. */
  ranked: T[];
  /** Items not yet inserted, in their original order. */
  pool: T[];
  /** The item currently being placed, or null once everything is ranked. */
  candidate: T | null;
  /** Binary-search window into `ranked` for the candidate's position. */
  lo: number;
  hi: number;
  /** How many questions have been answered. */
  asked: number;
}

export type DuelAnswer = 'candidate' | 'against' | 'tie';

/** Seeds the state with the first item settled and the second one in hand. */
export function startDuel<T>(items: T[]): DuelState<T> {
  if (items.length === 0) {
    return { ranked: [], pool: [], candidate: null, lo: 0, hi: 0, asked: 0 };
  }
  const [first, ...rest] = items;
  return pullNext({ ranked: [first], pool: rest, candidate: null, lo: 0, hi: 0, asked: 0 });
}

/** Takes the next item out of the pool and resets its search window. */
function pullNext<T>(state: DuelState<T>): DuelState<T> {
  if (state.pool.length === 0) {
    return { ...state, candidate: null, lo: 0, hi: 0 };
  }
  const [next, ...rest] = state.pool;
  return { ...state, candidate: next, pool: rest, lo: 0, hi: state.ranked.length };
}

export function isComplete<T>(state: DuelState<T>): boolean {
  return state.candidate === null && state.pool.length === 0;
}

/** The pair to show, or null when the ranking is finished. */
export function currentPair<T>(state: DuelState<T>): { candidate: T; against: T } | null {
  if (state.candidate === null || state.lo >= state.hi) return null;
  const mid = (state.lo + state.hi) >> 1;
  return { candidate: state.candidate, against: state.ranked[mid] };
}

/**
 * Records one answer. 'candidate' means the candidate is better than the item
 * it was shown against; 'tie' stops searching and parks the candidate directly
 * below that item.
 */
export function answer<T>(state: DuelState<T>, choice: DuelAnswer): DuelState<T> {
  if (state.candidate === null || state.lo >= state.hi) return state;

  const mid = (state.lo + state.hi) >> 1;
  let lo = state.lo;
  let hi = state.hi;

  if (choice === 'candidate') {
    hi = mid;
  } else if (choice === 'against') {
    lo = mid + 1;
  } else {
    // Tie — good enough, drop it in just after the item it tied with.
    lo = mid + 1;
    hi = mid + 1;
  }

  const next: DuelState<T> = { ...state, lo, hi, asked: state.asked + 1 };
  if (lo < hi) return next;

  // Window collapsed: the candidate's slot is `lo`.
  const ranked = [...next.ranked.slice(0, lo), next.candidate as T, ...next.ranked.slice(lo)];
  return pullNext({ ...next, ranked });
}

/** Rough question count up front, for the progress label. */
export function estimatedTotal(n: number): number {
  let total = 0;
  for (let k = 1; k < n; k++) total += Math.ceil(Math.log2(k + 1));
  return total;
}
