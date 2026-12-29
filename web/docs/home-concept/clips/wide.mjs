import {edit} from './v.mjs';
const base=`This is one frame from a fixed camera. Make a second photograph of the SAME moment in the SAME room, taken with the camera moved straight back about two metres and raised slightly to standing eye height, so we look over the back of an EMPTY chair on our side of the table at the same woman sitting across from us.
Keep her exactly the same person: identical face, hair, hoop earrings, beige zip hoodie, white T-shirt, crossed arms, tired and guarded expression, looking straight into the camera. She sits on the same grey metal-framed chair, with the cream tote bag on it.
Keep the same pale blue-grey partition walls, small blue poster, wood-look table, phone, clipboard and tissue box, and the same soft office light from above.
In the foreground, on our side of the table, stands one empty upholstered armchair in dark teal fabric, seen from behind and turned very slightly, inviting us to sit down. Nobody is in it.
She is in the middle of the picture, small enough that her head is just below the centre line. The top 45 percent of the picture is only plain, clean, evenly lit pale wall with nothing on it.
Photorealistic, natural skin, real camera, true proportions, one continuous room, no text, no extra people.`;
const r=await Promise.allSettled([edit(['sarah0.png'],'wide1.png',base),edit(['sarah0.png'],'wide2.png',base+' The walls continue straight up out of the frame, so no ceiling is visible.')]);r.forEach(x=>x.reason&&console.log(String(x.reason)));
