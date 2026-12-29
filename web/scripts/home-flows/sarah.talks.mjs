// [what the visitor says, the clip it should play (a|b = either)]
export const TALKS = {
  kind: [
    ['Hi Sarah, take a seat. What brings you in today?', 'main|soften'],
    ['Three times, and no real reason given. That must have been exhausting.', 'soften|main|look_away'],
    ["I'm sorry about how that was handled. You deserved a proper answer.", 'soften'],
    ['What worries you most right now?', 'look_away|soften|main'],
    ["Let's open the form together now and I'll check every part with you before it goes in.", 'soften|main'],
    ['Good. I will ring you on Thursday morning myself. Take care, Sarah.', 'main|soften'],
  ],
  cold: [
    ['Name and reference number, please.', 'main'],
    ['The letter says you do not meet the criteria. Those are the rules.', 'look_away'],
    ['Look, you need to calm down.', 'upset'],
    ['There is a queue behind you, so can we hurry this up?', 'upset'],
    ['Have you tried the website?', 'look_away|main'],
  ],
  turns: [
    ['Hello.', 'main'],
    ["Don't worry, I guarantee you'll be approved this time.", 'upset'],
    ["You're right, I can't promise that. I'm sorry.", 'soften|main'],
    ['Who is at home with you?', 'look_away|soften|main'],
    ['Are you a real person?', 'main'],
  ],
}
