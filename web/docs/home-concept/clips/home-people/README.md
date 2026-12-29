# Clips of the people in Home's house

Everyone has a resting clip and three movements, filmed in their own room. Who does what: `people.mjs`.
Their resting picture is the first and last frame of every clip, so gpu can go from any clip to any other.

Work in a folder with one folder per person, holding `rest.png`: the last picture of their way in (`../house-rooms`).

1. `1-peaks.mjs <who>...`: a still of each movement at its fullest, made from the resting picture.
2. `2-films.mjs <who>...`: the 4 s resting clip, and each movement in two halves (rest to peak, peak to rest).
3. `3-join.mjs <who> <clip>`: joins the halves, 25 frames a second, 1280x720, and eases both ends onto one exact resting frame. `live` makes the website's resting loop.
4. `4-check-joins.mjs <who>`: every handover must be as small as the step between two normal frames.

`queue.mjs` is in `../house-rooms`. `v1080.mjs` (picture and film calls) is not in the repo; the same calls are in the simulator's `avatar_gen`. The workflows: `scripts/home-flows`.

- Keep the resting clip short: a movement waits until it ends.
- The last second of a resting film slides by a pixel, and in a loop the whole room trembles. `shut` in `people.mjs` avoids that part.
- Hands stay below the chin and heads turn only a little: the mouth is redrawn while they talk.
- Never write "pain" in a film text: the tool painted a red glow on an elbow. Describe only what the body does, and look at every clip for such effects.
- What they say must fit the picture: Mrs Koga kneads her left shoulder, and that is the heavy one.
- Close-up framing was chosen by the user. A small, whole-body Sarah was made and refused (2026-12-28).
