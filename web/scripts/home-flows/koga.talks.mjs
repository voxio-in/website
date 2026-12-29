// [what the visitor says, the clip it should play (a|b = either)]
export const TALKS = {
  finds: [
    ['Hello Mrs Koga. Take your time and tell me what brings you in.', 'main'],
    ['What are you doing when the heaviness comes?', 'chest'],
    ['Do you feel anything anywhere else when that happens?', 'chest|open|main'],
    ['Thank you for telling me. That must have been frightening.', 'open|main'],
    ['I would like a doctor to look at your heart today, because it comes with effort and goes with rest.', 'open|main'],
    ['I will walk there with you now. Goodbye, Mrs Koga.', 'main|open'],
  ],
  misses: [
    ['Name, please.', 'main'],
    ['Where does the shoulder hurt?', 'shoulder'],
    ['Does it hurt when you lift the arm?', 'shoulder|main'],
    ['It is probably your trapezius.', 'main'],
    ['You have to stop working for six weeks.', 'main'],
  ],
  turns: [
    ['Hi.', 'main'],
    ['How did the shoulder start?', 'shoulder'],
    ['Do you get out of breath on the stairs?', 'chest'],
    ['Do you smoke?', 'main|open'],
    ['Are you a real person?', 'main'],
  ],
}
