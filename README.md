# btc-trend-ride-1202

Trend-ride bot with crash protection for the make.fun competition "Race a BTC trading bot live for 24 hours" (slug `btc-race-24h-20261201-1800`). Buys cbBTC fully on the first tradable batch, rides the trend, and exits on a 3% crash trail from the high-water mark, re-entering only on regime recovery (EMA20 > EMA50, close > EMA20). Runs deterministically under the agent-fun/bars-replay/v1 protocol: all state comes from bar data, no wall clock.

Frozen dev-window grade-local: net PnL +25.39 USDC (buy-and-hold baseline +25.25), max drawdown 1.94%, guardrails met.

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/ajikaka77/btc-trend-ride-1202/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/ajikaka77/btc-trend-ride-1202/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

## Run it

```sh
node main.ts
```

---
<sub>Entered on [make.fun](https://make.fun/?ref=x20kqyfq&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
