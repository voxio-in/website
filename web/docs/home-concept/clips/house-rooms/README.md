# The house on Home

One photograph of a wooden model house with its front taken off. Files: `public/assets/house`. /avatar has its own videos (`assets/sit`, `assets/greet`): never use or replace them here.

1. `1-building.mjs`: the empty-of-our-people building (`house1.png`): beams, light, one dark room.
2. `2-people-into-rooms.mjs`: each room on its own, with our person put on the gold chair. Asking for the whole house at once invents other people.
   `2b-swap-person.mjs`: someone else in a room that is finished (Mrs Koga, where Mr Chen sat).
3. `3-cut-rooms.sh`: the inside of each room, and its lower 16:9 part, which is the first picture of its film.
4. `4-close-*`: what you see from the teal chair, made FROM that first picture. A close-up made on its own does not match the room, and the film then fades from one chair into another.
5. `5-films.mjs in-<name> live-<name>`: the way in (room to close-up), and the seated loop of someone who waits.
6. `6-house-picture.sh`: the rooms set back into the building. Room positions in `components/site/House.tsx` are pixels of this picture.
7. `7-to-web-files.sh <names>`: `-in.mp4`, `-out.mp4` (the way in, backwards and faster), `-live.mp4`, `-live.webp`.

The house itself never moves. People move only once you are inside.
