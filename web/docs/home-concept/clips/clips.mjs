import {clip} from './v.mjs';
const keep='She stays exactly the same person with the same face, hair, clothes and crossed arms. Mouth closed, no speaking. Photorealistic, one continuous take, no cuts, no text, no extra people.';
const r=await Promise.allSettled([
 clip('wide2_720.png','sarah0_720.png','sit.mp4',`First-person view of someone walking up and sitting down in the empty teal chair. The camera glides forward and over the back of the teal chair, then lowers smoothly to seated eye height across the table from the woman, and comes to rest exactly on the last frame. The chair passes under and out of the bottom of the picture. She lifts her eyes slightly and watches the visitor sit down. Smooth steady movement that starts gently and settles softly. ${keep}`,4),
 clip('wide2_720.png','wide2_720.png','wait.mp4',`The camera is completely still. The woman waits, sitting with her arms crossed. She breathes naturally, blinks now and then, glances down at the table once and looks back up at us. Nothing else moves. The last frame matches the first frame exactly so it loops seamlessly. ${keep}`,8)]);
r.forEach(x=>x.reason&&console.log(String(x.reason)));
