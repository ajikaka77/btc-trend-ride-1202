// trend-ride with crash protection (btc-race-24h-20261201-1800)
// Speak agent-fun/bars-replay/v1 via the vendored SDK. Fully deterministic:
// state comes only from bar data (closes, seq, positions, cash, warmupBars).

import { runBars, BarsState } from './vendor/makefun-bars.ts';
import type { Batch, OrderInput } from './vendor/makefun-bars.ts';

const MAX_SLIPPAGE_BPS = 10_000; // like the kit baselines
// Crash trail: a 6%-in-an-hour crash is far past 3% from peak, so this always
// fires and cuts the loss well inside the 25% drawdown guardrail before recovery.
const TRAIL_BPS = 300; // exit when close falls 3% below its high-water mark
const S = 1_000_000n; // fixed-point scale for EMAs (deterministic integer math)

// persistent, data-derived state
let entered = false; // true iff we are actually holding (mirrors state.positions)
let highWater = 0n; // highest close (raw units) since entry
let ema20 = 0n; // fixed-point EMA(20) of closes
let ema50 = 0n; // fixed-point EMA(50) of closes

// EMA update in fixed point: k = 2/(n+1) for period n.
function updateEmas(close: bigint): void {
  if (ema20 === 0n) {
    ema20 = close * S;
    ema50 = close * S;
  } else {
    const k20 = (2n * S) / 21n;
    const k50 = (2n * S) / 51n;
    ema20 = (close * k20 + ema20 * (S - k20)) / S;
    ema50 = (close * k50 + ema50 * (S - k50)) / S;
  }
}

await runBars({
  onBatch(state: BarsState, _batch: Batch): OrderInput[] {
    const sym = state.hello.symbols[0].symbol;
    const close = state.close(sym);
    if (close === null) return [];
    updateEmas(close);

    const pos = state.positions.get(sym);
    const holding = pos !== undefined && pos.qty > 0n;
    const orders: OrderInput[] = [];

    // Why `entered` mirrors state.positions: an order decided on batch k fills only at
    // batch k+1's open and may be rejected (warmup, after_end, caps...). Keying off the
    // position each batch instead of the order we sent keeps the flag in sync with the
    // account, so a rejected buy can never leave us "holding" (or a stale high-water mark).
    if (holding && !entered) {
      // Just filled (or just appeared): start the crash trail at this close.
      entered = true;
      highWater = close;
    }

    if (holding) {
      // Riding the trend: ratchet the high-water mark, exit on a 3% crash trail.
      if (close > highWater) highWater = close;
      if (close * 10_000n <= highWater * (10_000n - BigInt(TRAIL_BPS))) {
        orders.push({ side: 'sell', symbol: sym, qty: pos.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
        // Keep `entered` true until the sell actually fills, so the trail doesn't reset
        // if the sell is rejected. The next batch's holding check resolves it.
      }
    } else {
      entered = false;
      // Not holding: enter on the first tradable batch (never sit in cash), then
      // only on regime recovery: EMA20 > EMA50 and close > EMA20.
      const firstTradable = state.seq === Math.max(1, state.warmupBars);
      const recovery = ema20 > ema50 && close * S > ema20;
      const minNotional = BigInt(state.hello.fees.min_notional_quote_units);
      if ((firstTradable || recovery) && state.cash >= minNotional) {
        orders.push({ side: 'buy', symbol: sym, notional_quote_units: state.cash, max_slippage_bps: MAX_SLIPPAGE_BPS });
        // Do NOT set entered here: it is set only when the fill shows up in positions.
        // highWater is initialized at that point, so a rejected buy leaves us clean.
      }
    }
    return orders;
  },
});
