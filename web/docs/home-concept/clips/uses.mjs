// Six people for "Who is it for?" on /calling and /webnav. edit() and queue() as in home-people.
import {edit} from './v1080.mjs';import {queue} from './queue.mjs'
process.env.AR='4:5'
const END='Photorealistic, real photograph, 35mm lens, soft natural light, fine natural grain, natural skin, correct hands. Colours only cream, warm wood, dark cyan and soft gold. Nothing readable anywhere: no words, no letters, no numbers, no logos, no interface, no watermark.'
const P={
 clinic:`A real portrait photograph, upright. An Indian woman of about fifty in a cream cotton kurta and thin gold glasses, the owner of a small clinic, stands behind her reception counter with a desk telephone on it, one hand resting on the closed appointment book, looking at us with a relaxed friendly smile. ${END}`,
 college:`A real portrait photograph, upright. An Indian man of about thirty-five with a short beard, in a dark cyan shirt, works in a college admissions office: he sits at a wooden desk with a telephone and a tidy pile of plain folders, one arm on the desk, looking up at us with a friendly, slightly tired smile. ${END}`,
 recruiter:`A real portrait photograph, upright. An East African woman of about thirty with short natural hair, in a mustard blouse, stands in a bright office corridor holding a mobile phone at her side and a thin plain folder, looking at us with an open, confident smile. ${END}`,
 daughter:`A real portrait photograph, upright. A Filipino woman of about forty in a cream sweater sits at a kitchen table with an open laptop turned away from us, her elderly mother standing behind her with a hand on her shoulder, both looking at us with warm small smiles. ${END}`,
 staff:`A real portrait photograph, upright. A tall white man of about fifty with a grey moustache, in a dark cyan work jacket, stands beside an office desk with an open laptop turned away from us, one hand on the back of the chair, looking at us with a wry, friendly smile, as if he does this only twice a year. ${END}`,
 visitor:`A real portrait photograph, upright. An older Chinese man of about seventy in a mustard cardigan sits in an armchair by a window with a tablet on his knees, its screen turned away from us, looking at us with a pleased, curious smile. ${END}`}
await queue(Object.entries(P).map(([o,t])=>({out:`u-${o}.png`,run:()=>edit([],`u-${o}.png`,t)})),2)
