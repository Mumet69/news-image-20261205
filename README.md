# The World in One Image — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/Mumet69/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/Mumet69/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

A program that draws one newspaper front page summing up Saturday 5 December 2026's world news: the Fort Hood firing squad scheduled for the day, Bitcoin falling below $50,000, a blast at Russia's Sarov nuclear research centre, a grenade wounding soldiers in Lebanon, Kim Jong Un ending his China state visit, and Gukesh holding Sindarov to a draw in the World Championship. Every story was verified against real reporting from that day before it was drawn.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/entry.png (1024x1024, deterministic: two runs are byte-identical)
```

## Layout

- `main.ts` — hand-in program (Node 22, standard library only): draws the front page with its own PNG encoder (node:zlib + CRC32) and its own 5×7 bitmap font, and writes `entry.png` to `MAKEFUN_OUTPUT_DIR`. No network, deterministic.

<!-- x8txzvb2 -->
