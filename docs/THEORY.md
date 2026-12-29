# Theory

The desk half of training: 19 short lessons in four tracks, one offered per day.

| Track | Offered on | Lessons |
| --- | --- | --- |
| Rope & knots | training days | 6 |
| Site signals | training days | 4 |
| Physics demos | rest days | 4 |
| Solo developer | rest days | 5 |

## Where it appears

- **Home:** one row under the workout. There is no sixth tab; the bar is full at five.
- **`/theory`:** every track, with progress and the next review date.
- **`/theory/:id`:** why it matters, safety note, steps, drill, then three recall rounds.

## The three rounds

The aim is recall on a work site, with no phone in hand, so each round removes some of the screen.

1. **See it:** a visual quiz. Hidden knot crossings, hand signals to name, moves to put in order.
2. **Picture it:** the pictures go away. Run it in your head and with your hands.
3. **Carry it:** one short phrase, then you grade the run you did without the screen.

On a review the lesson starts folded, so you recall before you reread. Round one is generated in
`frontend/src/lib/practice.js` from the lesson's `chain`, `poses` and knot drawing.

## How it schedules

Due reviews come first, oldest first. Otherwise the next new lesson comes from the matching
track you have covered least. *Got it* moves a lesson up the ladder (1, 3, 7, 16, 35 days),
*Hard* repeats the interval, and *Forgot* returns it to one day. The logic is in
`frontend/src/lib/learn.js`, with tests beside it.

## Adding a lesson

Add an object to `LESSONS` in `frontend/src/lib/learn-data.js`. Ids are saved in user state, so
never rename one. Rope and signal lessons must carry a `safety` note; a test enforces it.

## Knot diagrams

`frontend/src/lib/knots.js` holds each rope as control points plus an `over` string, one letter
per crossing in travel order. Crossings are found from the geometry and the tests fail if any
crossing does not have exactly one strand on top. `steps` says how far the rope is drawn at each
lesson step. A lesson gets a diagram when `KNOTS` has an entry under its id.

## Limits

- Lesson text is English only. The interface strings fall back to English in other languages.
- Three of the six knots have diagrams: bowline, clove hitch and sheet bend.
- This is a study aid. It does not qualify anyone as a crane signal person or rigger.
