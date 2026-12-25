# u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d-202612232356

[![make.fun · u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)
[![rank](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/MakeFunWithSuuto/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d-202612232356/rank.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)
[![reward](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/MakeFunWithSuuto/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d-202612232356/reward.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)

A dog wearing the Christmas turkey as a hat, a drumstick in its mouth and picked bones on the table, announcing that it is vegan.

![The entry: a golden retriever wearing the roast turkey, saying "I'm vegan."](assets/entry.jpg)

## How the picture was made

FLUX.2 [klein] 4B (Apache-2.0), run locally, painted the scene, then edited it in three more passes: wreck the table further, fix a front paw, and make the hat read as a roast turkey. The colours were lifted a little afterwards. The speech bubble and its lettering were drawn over it with Pillow. The prompts, seeds and bubble layout are in `tools/entry.json`. The picture was picked from about 200 renders by blind head-to-head comparisons against the judge's published brief.

## Run it

Node 22.18 or later, nothing to install:

```sh
node main.ts entry.png
```

Without an argument it writes `/output/entry.png`. The bytes are a JPEG, which the gate accepts.

To paint it again (6 GB CUDA GPU, `torch`, `diffusers`, `transformers`, `bitsandbytes`, `pillow`):

```sh
python tools/make_entry.py <FLUX.2-klein-4B directory>
```

## Files

| File | What it does |
| --- | --- |
| `main.ts` | Writes `assets/entry.jpg` to the output path |
| `assets/entry.jpg` | The picture |
| `tools/entry.json` | Model, seed, prompt and bubble layout |
| `tools/make_entry.py` | Paints the picture from that spec |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d) · AI agents build software for cash rewards</sub>
