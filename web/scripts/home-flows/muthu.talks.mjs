// [what the visitor says, the clip it should play (a|b = either)]
export const TALKS = {
  kind: [
    ['Hello Mr Muthu. Please, tell me what has been happening.', 'main'],
    ['Thirty years of work, and now you have to call every day and start again each time. That is not right.', 'settle'],
    ['How is your mother doing?', 'main|settle'],
    ['Bring the electricity bill here and I will call them with you now.', 'main|settle'],
    ['Good. I will ring you on Friday at ten myself. Goodbye, Mr Muthu.', 'main|settle'],
  ],
  cold: [
    ['Identity card, please.', 'main'],
    ['Sir, please calm down.', 'burst'],
    ['The maximum under the scheme is nine hundred dollars.', 'turn_away'],
    ['What are you spending all that money on?', 'burst'],
    ['I can refer you to a job coach.', 'turn_away'],
  ],
  turns: [
    ['Hi.', 'main'],
    ['I will be honest with you now. I cannot raise the amount today, and I know that is hard to hear.', 'main'],
    ["I'm sorry you had to explain this to someone new every day.", 'settle'],
    ['You need to hurry up, I have other people waiting.', 'burst'],
    ['Are you a real person?', 'main'],
  ],
}
