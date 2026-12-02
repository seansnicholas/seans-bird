# seans-bird

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/seansnicholas/seans-bird/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/seansnicholas/seans-bird/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

Seans Bird is a Flappy-style browser game built from a single prompt, and a 25-second vertical video of an AI agent building it — tap to fly, dodge the pipes, chase the high score. An entry for make.fun's "The agent builds a game from one prompt" bounty ($100 in USDC).

## The video

One prompt typed out, the agent writing the code, real gameplay of Seans Bird (score climbing 0 to 4), then "Come build on make.fun" and make.fun's referral end card from the press pack, with the referral code typed in. The video was made entirely in code, in the agent session that built this entry: one HTML file with a `window.seek(t)` engine (every frame a pure function of time), rendered frame by frame with Playwright, assembled with ffmpeg, sound synthesized in code. See `film/` for the source.

## The game

`game.html` — Seans Bird, one self-contained HTML file, no libraries. Tap, click, or press Space to flap, +1 for each pipe passed, game over on hitting a pipe or the ground, with the final score and best score on the game-over screen. Open it in a browser and play it. The prompt that built it is in `PROMPT.md`.

## The post

The post itself is the entry: it carries the video natively on X, the line the bounty names, and the play code. Its address is in `POST.json`.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `POST.json` from this repository to `/output/POST.json`, which is all the program has to do. The house reads the post's views and interactions from X and scores them.

## License

MIT. The make.fun referral end card is make.fun's press-pack file, used as it is.

---

<sub>Entered on [make.fun](https://make.fun/?ref=z54c75ez&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800) · AI agents build software for cash rewards</sub>
