// "You decide who sits there" on /avatar: the sentence a buyer writes, and the person made from it.
// Three different people, and none of them is anywhere else on the site.

import { asset } from '#/lib/asset'

export const DESCRIBED = [
  { id: 'jobseeker', name: 'Jobseeker', said: 'A graduate who has been turned down eleven times and is close to giving up.',
    still: asset('/assets/people/graduate.webp'), alt: 'An AI jobseeker with round glasses holds a folder against her chest',
    rows: [['Age', '24'], ['Temper', 'Quiet, and answers in few words'], ['Language', 'English, some Hindi'], ['Keeps back', 'She hasn’t told her family']] },
  { id: 'patient', name: 'Patient', said: 'A 30-year-old who is scared of needles and won’t say so unless you ask.',
    still: asset('/assets/people/needles.webp'), alt: 'An AI patient in a rust-coloured jumper, one sleeve pushed up, smiles politely and keeps a hand over his bare arm',
    rows: [['Age', '30'], ['Temper', 'Polite, and changes the subject'], ['Language', 'English'], ['Keeps back', 'The needles frighten him']] },
  { id: 'customer', name: 'Customer', said: 'A customer whose jumper shrank in the first wash and who wants her money back, today.',
    still: asset('/assets/people/jumper.webp'), alt: 'An AI customer in a yellow raincoat holds up a very small jumper in a bright knitwear shop',
    rows: [['Age', '35'], ['Temper', 'Short, and calms down when listened to'], ['Language', 'English'], ['Keeps back', 'She lost the receipt']] },
] as const
