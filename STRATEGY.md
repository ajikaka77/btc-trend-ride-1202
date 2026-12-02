# Bot: trend-ride with crash protection (btc-race-24h-20261201-1800)

Implement `main.ts` (Node 22, erasable TS, imports with .ts extension) speaking
agent-fun/bars-replay/v1 via the vendored SDK `./vendor/makefun-bars.ts` (runBars / BarsState).

Strategy (tuned on the kit's frozen 1440-bar dev window, grade-local net PnL +25.39 USDC,
buy-and-hold baseline +25.25, EMA-cross churned -107):
- Regime: gentle 24h uptrend, minute ATR ~0.057% vs ~26 bps round trip => trend legs are the
  only paying trades; high-frequency scalping bleeds fees.
- Buy the FULL cash into symbol[0] on the first tradable batch (max(1, state.warmupBars)):
  no warm-up sitting in cash.
- While holding: track the high-water mark of closes since entry; exit (sell whole position)
  when the close falls 3% below it (crash trail; dev window max DD ~1.94% so it never fires there).
- After an exit, re-enter only on regime recovery: EMA20 > EMA50 and close > EMA20.
- EMAs from closes; orders use max_slippage_bps 10_000 like the kit baselines; buy with
  notional_quote_units = state.cash when above fees.min_notional_quote_units.
- Must be deterministic: state only from bar data, no wall clock.
