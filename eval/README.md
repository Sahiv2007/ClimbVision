# Analyzer evaluation

This measures how good the route analyzer actually is, using photos where **you** know the answer.
Without this, every prompt or model change is a guess.

## What to collect (start with 30-50 photos)
- Photos like your users will take: phone, gym lighting, a few off-angle, a few with several routes on the wall.
- For each: the **setter's grade** (from the tag/app, not your opinion), and ideally which route (hold color).
- Optional but valuable: the real positions of the holds of that route, as percentages of the image.
- Include some **bad** photos (blurry, dark, not a wall). The right answer for those is "unclear".
- Privacy: photos of people are personal data. Prefer shots of the wall only, and don't commit images publicly.

## Files
```
eval/
  cases.json          your cases (see cases.example.json)
  images/             your photos (gitignored)
  results/            output of each run (gitignored)
```

## Case format (`cases.json`)
```json
[
  {
    "id": "gym-a-red-v3",
    "image": "images/gym-a-red-v3.jpg",
    "routeHint": "the red holds",
    "truth": {
      "grade": "V3",
      "holds": [ { "type": "start", "x": 31.5, "y": 82 }, { "type": "finish", "x": 55, "y": 12 } ]
    }
  }
]
```
`truth.grade` and `truth.holds` are both optional; metrics that need a missing field are skipped.
Hold `x`/`y` are percent of image width/height from the top-left. Hold `type` is only needed for
start/finish holds.

## Run
```bash
OPENAI_API_KEY=sk-... npm run eval:analyzer -- --cases eval/cases.json --repeat 3
```
Real OpenAI calls: it costs money. `--limit 5` runs just the first 5 cases. `--repeat 3` runs each photo
3 times to measure consistency.

## Reading the summary
- **ok / unclear / errors / retry**: how often the model produced a usable answer, said it couldn't tell, failed, or needed a repair retry.
- **grade exact / within 1 step**: against the setter's grade. "Within 1 step" is one V-grade, one letter on 5.10+, one French sub-grade.
- **by confidence**: if "high" confidence isn't clearly more accurate than "low", the confidence labels are meaningless and shouldn't be shown to users.
- **holds precision / recall / F1**: a predicted hold counts as right if it is within 6% of the image of a real hold (one-to-one). This is what decides whether the on-photo overlay can be trusted.
- **consistency**: how often repeated runs on the same photo agree on the grade. Low means the answer is mostly noise.

Compare runs before and after any change to the prompt, model (`OPENAI_MODEL`) or normalization.
