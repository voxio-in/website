// The prepared requests the website demo can act out. No AI runs: each one is a fixed list of
// steps on a made-up hospital page, and the page says so.

export type Field = { id: string; label: string; options?: string[]; choices?: string[]; full?: string[]; placeholder?: string; note?: string; must?: boolean }
export type Step = { field: string; value: string; say: string }
export type Sample = {
  id: string
  ask: string
  /** The link it has to find, and what it says on the way. */
  link: string
  opening: string
  steps: Step[]
  /** A box it can't fill from the request, so it asks. */
  asks?: { field: string; say: string }
  end: string
}
export type Form = { title: string; send: string; sent: string; fields: Field[] }

/** The sample hospital's own menu: long on purpose, because real ones are. */
export const LINKS = [
  'About us', 'Our doctors', 'Departments', 'Book a visit', 'Visiting hours', 'New patient form',
  'Test reports', 'Insurance desk', 'Pharmacy', 'Health packages', 'Parking', 'Careers',
]

export const NEW_PATIENT: Form = {
  title: 'New patient form',
  send: 'Send the form',
  sent: 'Done. This is a sample hospital, so nothing was sent.',
  fields: [
    { id: 'name', label: 'Patient’s name', must: true },
    { id: 'rel', label: 'You are the patient’s', options: ['Son or daughter', 'Parent', 'Husband or wife', 'Friend', 'I am the patient'] },
    { id: 'dob', label: 'Date of birth' },
    { id: 'sex', label: 'Sex', choices: ['Female', 'Male', 'Other'] },
    { id: 'city', label: 'City' },
    { id: 'lang', label: 'Language', options: ['English', 'Hindi', 'Marathi', 'Tamil', 'Bengali', 'Telugu'] },
    { id: 'first', label: 'Been here before?', choices: ['Yes', 'No'] },
    { id: 'cond', label: 'Long-term illness' },
    { id: 'ins', label: 'Insurance', choices: ['Yes', 'No'] },
    { id: 'phone', label: 'Phone number', placeholder: 'Use a made-up number', must: true },
    { id: 'allergy', label: 'Allergies' },
    { id: 'blood', label: 'Blood group', options: ['Not sure', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
    { id: 'policy', label: 'Policy number' },
    { id: 'email', label: 'Email' },
  ],
}

export const NEW_PATIENTS: Sample[] = [
  {
    id: 'mother',
    ask: 'Register my mother, Meera Das, born 4 March 1958. She lives in Pune, speaks Marathi and has diabetes. It’s her first visit. We have insurance',
    link: 'New patient form', opening: 'That’s the new patient form.',
    steps: [
      { field: 'name', value: 'Meera Das', say: 'Her name.' },
      { field: 'rel', value: 'Son or daughter', say: 'She is your mother.' },
      { field: 'dob', value: '4 March 1958', say: 'Her date of birth.' },
      { field: 'sex', value: 'Female', say: 'You said mother, so I chose Female.' },
      { field: 'city', value: 'Pune', say: 'She lives in Pune.' },
      { field: 'lang', value: 'Marathi', say: 'She speaks Marathi.' },
      { field: 'first', value: 'No', say: 'It’s her first visit.' },
      { field: 'cond', value: 'Diabetes', say: 'You said diabetes.' },
      { field: 'ins', value: 'Yes', say: 'You have insurance.' },
    ],
    asks: { field: 'phone', say: 'You didn’t give a phone number, so I need to ask for one.' },
    end: 'Add a phone number and check it. You press the last button.',
  },
]
