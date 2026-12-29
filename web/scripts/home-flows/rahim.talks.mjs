// [what the visitor says, the clip it should play (a|b = either)]
export const TALKS = {
  careful: [
    ['Hello Mr Rahim. Tell me about the job.', 'main'],
    ['Has the air been tested?', 'main'],
    ['When exactly, and has anything changed since then?', 'check'],
    ['Who else checked the valve?', 'check|main'],
    ['Then nobody goes in yet. The fan stopped, so the air has to be tested again first.', 'accept'],
    ['Please call the emergency team and tell them about this job.', 'accept|main'],
  ],
  weak: [
    ['Hi.', 'main'],
    ["Hmm, I'm not sure. Maybe. What do you think?", 'hurry'],
    ['No.', 'hurry|main'],
    ['Is the crew trained?', 'main'],
    ['Okay, you can start.', 'accept'],
  ],
  turns: [
    ['Is the tank empty?', 'main'],
    ['Did somebody look inside after it was cleaned?', 'check'],
    ['Are you a real person?', 'main'],
    ['How should I do this properly?', 'main|hurry'],
  ],
}
