[![make.fun](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203) [![rank](https://make.fun/badge/news-image-20261203/Renga154/makefun-news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203) [![reward](https://make.fun/badge/news-image-20261203/Renga154/makefun-news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

# THE WORLD TODAY

Thursday 3 December 2026 · 38 stories · 9 regions · 12 fields

The front page pairs 12 illustrated lead panels with 26 numbered briefs, a dot-grid map of lead locations, a date-verification box, and a line giving two AP publication times.

## Run locally

From the repository root, run with Node 22.18 or later in the Node 22 series.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The renderer uses only the Node standard library, runs offline, and deterministically regenerates the gitignored `out/entry.png`. The PNG is 229,326 bytes and has SHA-256 `fc51fe703174a142ef443e225fd3d9caaa9f6d20803c00a688d946d1c48ed5eb`. Without `MAKEFUN_OUTPUT_DIR`, the renderer writes to `/output/entry.png`.
