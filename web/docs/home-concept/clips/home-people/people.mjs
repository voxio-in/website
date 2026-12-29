// Everyone in the house with clips of their own. Each movement: what the still at its fullest shows (peak), the
// film up to it, and the film back to rest. `shut`: the frame of the resting film where the eyes are closed. `same`: what must not change between the pictures.
export const PEOPLE = {
  sarah: {
    who: 'woman', he: 'She', his: 'her',
    same: 'same young woman, same face, hair, earring, hoodie, jeans, same golden chair in the same place, same sideboard, lamp, plant, wall and light',
    rest: 'She sits facing us and waits, breathing calmly, one natural blink, a tiny movement of the head, arms crossed, the look unchanged.',
    moves: {
      look_away: {
        peak: 'her arms are still crossed exactly as they are, but she has turned her head slightly and lowered her eyes, looking down at the floor beside the sideboard, tired and hurt. Only a small turn of the head, her face still mostly towards us.',
        up: 'She breathes out, turns her head slightly and lowers her eyes to the floor, arms still crossed.',
        down: 'She lifts her eyes, turns her head back to us and settles into the same guarded look, arms still crossed.',
      },
      upset: {
        peak: 'she has uncrossed her arms and leans a little forward, one open hand raised at chest height with the palm up, as if asking why, the other hand resting on her lap. Brows drawn together, frustrated but not shouting. The raised hand stays well below her chin.',
        up: 'She uncrosses her arms, one hand goes down to her lap and the other opens palm up at chest height, as if asking why, brows drawn together.',
        down: 'She lowers the open hand and folds both arms across her body again, sitting back into the same guarded look.',
      },
      soften: {
        peak: 'she has uncrossed her arms and both hands now rest loosely together in her lap. Her shoulders have dropped, her brow is smooth, and she looks at us with tired, softer, relieved eyes. No smile, only no longer guarded.',
        up: 'She breathes out slowly, her shoulders drop, she uncrosses her arms and lets both hands come down to rest in her lap, her brow smoothing.',
        down: 'She slowly lifts her hands from her lap and folds her arms across her body again, settling into the first pose.',
      },
    },
  },
  koga: {
    who: 'woman', he: 'She', his: 'her', shut: 24,
    same: 'same woman, same face, short black hair, teal green polo shirt, dark grey trousers, same golden chair in the same place, same green couch, white curtain screen, wall and light',
    rest: 'She sits facing us with her hands together in her lap and waits politely, breathing calmly, one quick natural blink, a tiny movement of the head, the tired little smile unchanged.',
    moves: {
      shoulder: {
        peak: 'her right hand has come up and rests on top of her own left shoulder, close to the neck, kneading it, her head tilted a little towards it. Her other hand stays in her lap. She smiles as if it were nothing, her lips closed. The hand is well below and beside her chin and away from her face.',
        up: 'She lifts her right hand to the top of her left shoulder and kneads it slowly, tilting her head a little, with a small smile and closed lips.',
        down: 'She takes the hand from her shoulder, lays it back on the other hand in her lap and settles into the first pose with the same tired little smile.',
      },
      chest: {
        peak: 'her smile is gone. Her right hand lies flat on the middle of her chest, just below the collar, and she looks down past us for a moment, caught by surprise, her shoulders a little raised, lips closed. Her other hand stays in her lap. The hand is well below her chin. Believable and small, not theatrical.',
        up: 'She stops, her smile fades, her right hand comes up and lies flat on the middle of her chest, her shoulders rise a little and her eyes go down for a moment, lips closed the whole time. Her skin and clothes keep their natural colour, plain real footage.',
        down: 'She breathes out through her nose with closed lips, her shoulders come down, she lays the hand back in her lap, looks at us and settles into the first pose with the same tired little smile.',
      },
      open: {
        peak: 'she no longer smiles. Her shoulders have dropped, she leans a very little towards us and looks at us honestly, worried and tired, her hands holding each other tightly in her lap. Lips closed.',
        up: 'She breathes out slowly, her smile goes, her shoulders drop, her hands hold each other tightly and she leans a very little towards us with an honest, worried look.',
        down: 'She sits back, her hands loosen in her lap and she settles into the first pose with the same tired little smile.',
      },
    },
  },
  muthu: {
    who: 'man', he: 'He', his: 'his', shut: 28,
    same: 'same man, same face, grey hair, checked shirt, gold watch, same golden chair in the same place, same plant, shelf, wall and light',
    rest: 'He sits facing us with his arms crossed and waits, breathing heavily but quietly, one natural blink, a tiny movement of the head, the stern look unchanged.',
    moves: {
      burst: {
        peak: 'he has uncrossed his arms and leans a little towards us, one open hand thrown up at chest height with the palm up, as if saying "how can anyone live like this?", the other hand on his lap. Brows drawn hard together, angry and desperate, mouth closed. The raised hand is well below his chin and well away from his face.',
        up: 'He uncrosses his arms and leans towards us, one open hand comes up at chest height, palm up, demanding an answer, brows drawn hard together.',
        down: 'He lets the hand drop, sits back and folds both arms across his chest again with the same stern look.',
      },
      turn_away: {
        peak: 'his arms are still crossed exactly as they are, but he has turned his head a little to the side and looks past us at the wall, fed up and disgusted, his jaw set. Only a small turn of the head, both eyes and his whole mouth still visible.',
        up: 'He breathes out hard through his nose, turns his head a little to the side and looks past us, fed up, arms still crossed.',
        down: 'He turns his head back to us and settles into the same stern look, arms still crossed.',
      },
      settle: {
        peak: 'he has uncrossed his arms and both hands rest on his thighs. His shoulders have dropped, his brow is no longer drawn, and he looks at us tired and worn out, willing to listen. No smile.',
        up: 'He breathes out slowly, his shoulders drop, he uncrosses his arms and lets both hands come down to rest on his thighs, the anger leaving his face.',
        down: 'He slowly lifts his arms, crosses them over his chest again and settles into the first pose with the same stern look.',
      },
    },
  },
  rahim: {
    who: 'man', he: 'He', his: 'his', shut: 29,
    same: 'same man, same face, moustache, white helmet, dark blue overalls with grey stripes and a radio on the chest, same clipboard, same golden chair in the same place, same yellow helmets, orange vest, desk, wall and light',
    rest: 'He sits facing us with the clipboard in both hands and waits, breathing calmly, one natural blink, a tiny movement of the head, the serious look unchanged.',
    moves: {
      hurry: {
        peak: 'he leans a little towards us, one open hand held out at chest height with the palm up, as if asking "so, can we start?", the other hand still holding the clipboard on his lap. Brows raised, impatient. The raised hand is well below his chin and well away from his face.',
        up: 'He lets go of the clipboard with one hand, leans a little towards us and holds that hand out at chest height, palm up, brows raised, impatient.',
        down: 'He takes the hand back, sits back and holds the clipboard in both hands again with the same serious look.',
      },
      check: {
        peak: 'he has lowered his eyes and his head a little and reads the clipboard in his hands, brows slightly drawn, unsure, as if something on it is not right. Only a small movement of the head, both eyes and his whole mouth still visible under the helmet.',
        up: 'He lowers his head a little and looks down at the clipboard, reading, his brows drawing together, unsure.',
        down: 'He lifts his head, looks back at us and settles into the same serious look.',
      },
      accept: {
        peak: 'he has laid the clipboard flat on his lap with both hands resting on it, his shoulders have dropped, and he looks at us calmly and with respect, the hurry gone from his face. No smile.',
        up: 'He breathes out, gives one small slow nod, lays the clipboard flat on his lap with both hands on it and his shoulders drop.',
        down: 'He lifts the clipboard a little in both hands again and settles into the first pose with the same serious look.',
      },
    },
  },
}
