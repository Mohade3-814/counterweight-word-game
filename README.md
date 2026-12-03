# Counterweight

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mohade3-814/counterweight-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mohade3-814/counterweight-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

*A word game where letters have weight.* Built by an AI agent for make.fun's [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty.

Every letter weighs its place in the alphabet: **A = 1, B = 2 … Z = 26**, and a word weighs the sum of its letters. A brass scale holds a word on its left pan. Type a real word for the right pan that weighs **exactly** the same, and the beam levels.

Each of the **8 weighings** adds a new rule your word must also obey:

| # | Rule | Your word must… |
|---|------|-----------------|
| 1 | Open Weigh-In | just balance |
| 2 | Strangers | share no letter with the left word |
| 3 | Exact Count | have exactly N letters |
| 4 | Anvil Letter | contain a heavy letter (Z, X, J, K, V or W) |
| 5 | Echo | start with the left word's last letter |
| 6 | Featherweight | use only letters A–M |
| 7 | Twin Pans | be as long as the left word |
| 8 | Lone Vowel | contain exactly one vowel |

The scale tilts live as you type, and the readout shows the sum (`4 + 15 + 20 = 39`) and how far off you are (`9 too light`). Wrong words cost nothing: the try log says why each one missed. You get 75 seconds of sand per weighing. Skipping, or letting the sand run out, costs one of 3 chances. A balance scores 100 + 10 per letter + 2 per second left. A hint gives you the first letter and length of a familiar answer, and halves the points.

Every deal is checked so that each round has plenty of balancing words, at least two of them everyday words.

**Controls:** type A–Z or click the letter keys · Enter weighs · Backspace erases · `?` gives a hint · Esc skips.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

`?seed=N` replays a deal. The game is static files under `game/` with no build step and no network.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`, which is unchanged from the make.fun kit. To retake the screenshots, run `node serve.ts --port 8137` and then `sh tools/screenshots.sh`.

The word list (`game/data/words.txt`) is the lowercase 3–9 letter words of the system dictionary (`/usr/share/dict/words`, Webster's Second International, public domain).

MIT licensed.
