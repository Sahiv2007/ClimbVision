# Analyzer evaluation

This measures how good the route analyzer actually is, using photos where **you** know the answer.
Without it, every change to the prompt or model is a guess.

The whole job is: **photos → prepare → label → check → run.** About 2-3 hours for 40 photos, most of
it spent labelling hold positions.

## 1. Take the photos (30-50, on your phone, like a real user)

| Do | Why |
|---|---|
| Only photos where you **know the setter's grade** (gym tag / app / guidebook) | Your own opinion of the grade is not ground truth. |
| Spread over **at least 4-5 different grades** | If 60% of photos are V3, an analyzer that always says V3 looks great. |
| Mix **3+ walls or gyms**, slab / vertical / overhang, different lighting | Otherwise you measure one wall's quirks. |
| Include **busy walls with several routes**, and name the route you mean (hold color) | That's the hardest and most common real case. |
| Include **3-5 deliberately bad photos**: blurry, too dark, not a climbing wall | The right answer is "unclear"; this tests that it doesn't make things up. |
| Shoot from where a climber would stand, full route in frame | That's how the app will be used. |
| Keep people out of frame | Photos of people are personal data. |

Rope routes work too (use the 5.x or French grade).

## 2. Prepare the photos (fixes rotation, shrinks, removes location)

Phones save many photos sideways plus a hidden "rotate me" flag. Your browser honors the flag; the model
may not, which would put every hold position 90 degrees off. This step bakes the rotation in, shrinks
the photos, and **removes all metadata including GPS location**.

Put the originals in a folder (say `C:\Users\you\Pictures\climb-raw`), then:

```bash
npm install
npm run eval:prep -- --in "C:\Users\you\Pictures\climb-raw" --out eval/images
```

iPhone tip: if a file fails, set Settings > Camera > Formats > **Most Compatible** and re-shoot, or export
the photo as JPEG. HEIC is best-effort only.

## 3. Label them (point and click)

Double-click **`eval/label.html`** (opens in Chrome/Edge/Firefox; nothing is uploaded).

1. **Choose photos**: select everything in `eval/images`.
2. For each photo enter the **setter's grade** (`V3`, `5.10a`, `6b+`). Add a **route hint** if the wall has
   several routes ("the red holds").
3. Optional but the most valuable part: **mark the holds of that one route**. Pick a type (keys `1-4`),
   click each hold in the photo. Always mark the start holds and the finish hold. Click a marker to
   remove it. Do this for **at least 10-15 photos** with a clear route; skip it on the rest.
4. Tick **Deliberately bad photo** for the blurry/dark ones (no grade needed).
5. Click **Done ✓**. Your progress autosaves in the browser. If you close the tab, choose the same
   photos again and carry on.
6. **Download cases.json** and put it at `eval/cases.json`.

## 4. Check it before spending money

```bash
npm run eval:check
```

It fails on real mistakes (missing images, unrecognized grades, out-of-range holds) and warns about
things that would make results misleading (too few photos, one grade dominating, no bad photos...).
Fix the errors; take the warnings seriously.

## 5. Run it

This calls OpenAI and costs money. Roughly a cent or two per run at typical gpt-4o prices, so 50 photos
x 3 repeats is on the order of a few dollars (check your OpenAI pricing). Try `--limit 5` first.

PowerShell:
```powershell
$env:OPENAI_API_KEY = "sk-..."
npm run eval:analyzer -- --repeat 3
```
Command Prompt: `set OPENAI_API_KEY=sk-...` then the same `npm run`. Never commit the key.

Each run saves full results to `eval/results/` (gitignored).

## 6. Read the results

- **ok / unclear / errors / retry**: how often it gave a usable answer, said it couldn't tell, failed, or needed a repair retry.
- **good photos wrongly refused / bad photos correctly refused**: it should refuse the bad ones and not the good ones.
- **grade exact / within 1 step**: against the setter's grade. "Within 1 step" is one V-grade, one letter on 5.10+, or one French sub-grade. An answer in the *wrong grading system* counts as wrong.
- **by confidence**: if "high" confidence isn't clearly more accurate than "low", the confidence labels are meaningless and shouldn't be shown to users.
- **holds precision / recall**: a predicted hold is right if within 6% of the image of a real hold. This decides whether the on-photo overlay can be trusted at all. If recall is low, drawing holds on the photo misleads climbers.
- **consistency**: how often repeated runs on the same photo agree on the grade. Low means the answer is mostly noise.

## Don't fool yourself

- **Hold back a third of the photos.** Tune the prompt on two thirds; look at the held-back third only once
  at the end. Otherwise you are teaching the prompt your own photos and the final number lies.
- With 40 photos, one photo moves "within 1 step" by about 2.5 points. Differences of a few points between
  two runs are noise. Look for big, consistent differences.
- Re-run the same photos after every change (prompt, `OPENAI_MODEL`, normalization) and compare.

## Case file format (if you'd rather write it by hand)

```json
[
  {
    "id": "gym-a-red-v3",
    "image": "images/gym-a-red-v3.jpg",
    "routeHint": "the red holds",
    "truth": {
      "grade": "V3",
      "holds": [ { "type": "start", "x": 31.5, "y": 82 }, { "x": 40, "y": 61 }, { "type": "finish", "x": 55, "y": 12 } ]
    }
  },
  { "id": "blurry-1", "image": "images/blurry-1.jpg", "truth": { "expectUnclear": true } }
]
```
Hold `x`/`y` are percent of image width/height from the top-left; `type` is `start`, `crux` or `finish`
(omit it for ordinary holds).
