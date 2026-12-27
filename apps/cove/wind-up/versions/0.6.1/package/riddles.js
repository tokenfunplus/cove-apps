export const riddles = [
  {
    id: "booth", title: "Three in a booth", theme: 0,
    tip: "Pip, Kit and Bo pose in a row in a photo. As you look at the print, Pip is somewhere left of Kit. Kit is at neither end. Who is on the far right?",
    choices: ["Kit", "Pip", "Bo"], answer: 2,
    hint: "Place Kit first. There is only one spot away from the ends.",
    why: "Kit must be in the middle. Pip takes the left spot, leaving the right one for Bo.", minutes: 1
  },
  {
    id: "crop", title: "Trim the print", theme: 0,
    tip: "A print of the carousel is 12 cm wide and 8 cm tall. Trim equal strips from the left and right edges only to make a square. How wide is each strip?",
    choices: ["2 cm", "4 cm", "1 cm"], answer: 0,
    hint: "The height stays the same. Share the extra width between two edges.",
    why: "The square must be 8 cm wide. Removing 4 cm in total means taking 2 cm from each edge.", minutes: 1
  },
  {
    id: "reflection", title: "Mirror marquee", theme: 0,
    tip: "A row of round bulbs appears above the ticket booth. B means blue and G means gold. Which row looks the same in a photo flipped left to right?",
    choices: ["BGGBGBG", "BGBGGBGB", "GGBGBBGG"], answer: 1,
    hint: "Compare the two ends, then move inward one pair at a time.",
    why: "BGBGGBGB has matching pairs from the outside in, blue, gold, blue and gold. The last row has a mismatched middle pair.", minutes: 1
  },
  {
    id: "shutters", title: "Two shutters", theme: 0,
    tip: "Two clockwork cameras click together at noon. One clicks every 4 seconds, the other every 6 seconds. When do they next click together?",
    choices: ["After 8 seconds", "After 10 seconds", "After 12 seconds"], answer: 2,
    hint: "List the first three click times for each camera.",
    why: "The first camera clicks at 4, 8 and 12 seconds. The other clicks at 6 and 12. Their first overlap after noon is at 12.", minutes: 1
  },
  {
    id: "pointer", title: "Spin the wheel", theme: 1,
    tip: "Six equal sectors run clockwise from the top in this order. Camera, shoe, pencil, leaf, book, cup. The wheel turns clockwise by two sectors. What meets the fixed top pointer?",
    choices: ["Pencil", "Book", "Cup"], answer: 1,
    hint: "The pointer stays still. Follow the sector just to the left of the camera as the wheel turns.",
    why: "After one step the cup reaches the top. The book follows it on the second step. The pencil would arrive if the wheel turned the other way.", minutes: 2
  },
  {
    id: "baton", title: "Pass the baton", theme: 1,
    tip: "Red, Blue, Gold and Green sit in that order clockwise around a ring. Red holds a baton. It goes five seats clockwise, then two seats back. Who has it?",
    choices: ["Blue", "Gold", "Green"], answer: 2,
    hint: "Cancel two clockwise moves against the two moves back.",
    why: "The baton ends up three seats clockwise from Red. Follow Blue, Gold, then Green.", minutes: 1
  },
  {
    id: "rhythm", title: "Drum rehearsal", theme: 1,
    tip: "A drummer repeats four beats in order. Tap, tap, rest, clap. The first tap is beat 1. What happens on beat 22?",
    choices: ["Tap", "Rest", "Clap"], answer: 0,
    hint: "Five full repeats take you to the end of beat 20.",
    why: "Beat 21 begins another repeat. Beat 22 is its second tap. Even the rest takes a beat.", minutes: 1
  },
  {
    id: "bow", title: "Curtain call", theme: 1,
    tip: "Ada is fifth in line for a bow. The first two performers bow and leave. Then a clown behind Ada moves just ahead of her. How many people now stand ahead of Ada?",
    choices: ["2", "3", "4"], answer: 1,
    hint: "Begin by counting the people ahead of Ada when she is fifth.",
    why: "Four people start ahead of Ada. Two leave and one steps in, so three stand ahead of her. Ada is now fourth.", minutes: 1
  },
  {
    id: "note", title: "The secret note", theme: 2,
    tip: "The first letter of each sentence in this note names a place in the circus. “Roll out the rugs. Ink the stars. Number the seats. Greet each guest.” Where should the troupe meet?",
    choices: ["Ring", "Gate", "Tent"], answer: 0,
    hint: "Look at the four commands that begin the sentences.",
    why: "Roll, Ink, Number and Greet give R, I, N and G. The troupe should meet in the ring.", minutes: 1
  },
  {
    id: "drawer", title: "Backward type", theme: 2,
    tip: "The printer sets a word backward, and it becomes REWARD. Which word did the printer start with?",
    choices: ["WARDER", "DRAWER", "REDRAW"], answer: 1,
    hint: "Read REWARD from the last letter to the first.",
    why: "The last three letters, ARD, turn into DRA. The first three, REW, turn into WER. Put them together to get DRAWER.", minutes: 1
  },
  {
    id: "type", title: "Ink shortage", theme: 2,
    tip: "A printer has exactly the letter tiles in RINGMASTER. Each tile can be used once and some can be left over. Which act can go on the poster?",
    choices: ["MIMES", "SINGERS", "TAMERS"], answer: 2,
    hint: "Check which letter has a spare tile in RINGMASTER.",
    why: "Only R appears twice. MIMES needs two M tiles and SINGERS needs two S tiles. T, A, M, E, R and S are all available.", minutes: 2
  },
  {
    id: "bridge", title: "The missing sign", theme: 2,
    tip: "One three-letter word goes in both gaps on a costume trunk. BIG ___ names the main circus tent. ___ HAT names a tall formal hat. Which word fits both?",
    choices: ["TOP", "RED", "SUN"], answer: 0,
    hint: "Think of the hat a stage magician might pull a rabbit from.",
    why: "A circus tent is a big top. A top hat has a tall crown and a flat top.", minutes: 1
  },
  {
    id: "beetles", title: "Count the feet", theme: 3,
    tip: "Six wind-up toys share a shelf. Each is a four-legged frog or a six-legged beetle. Together they have 32 legs. How many are beetles?",
    choices: ["3", "4", "5"], answer: 1,
    hint: "Imagine six frogs first. Each time you trade a frog for a beetle, you gain two legs.",
    why: "Six frogs would have 24 legs. The extra 8 legs require four beetles, leaving two frogs.", minutes: 2
  },
  {
    id: "lily", title: "Clockwork lily", theme: 3,
    tip: "A brass lily opens on Thursday night, stays shut for two nights, then opens again. This three-night cycle repeats. Counting Thursday as the first opening, which night is the fourth?",
    choices: ["Saturday", "Sunday", "Tuesday"], answer: 0,
    hint: "The first two closed nights are Friday and Saturday. Count openings, including the first.",
    why: "The opening nights are Thursday, Sunday, Wednesday and Saturday. There are three gaps of three nights between the first and fourth.", minutes: 2
  },
  {
    id: "birds", title: "Birds on a wire", theme: 3,
    tip: "Seven paper swallows perch in a row. The red one is third from the left and the blue one is second from the right. How many birds sit strictly between them?",
    choices: ["3", "1", "2"], answer: 2,
    hint: "Number all the perches from the left. The rightmost is number 7.",
    why: "Red sits on perch 3 and blue sits on perch 6. Perches 4 and 5 are the two between them.", minutes: 1
  },
  {
    id: "seed", title: "A hidden seed", theme: 3,
    tip: "One pot hides a seed. Exactly one sign is true. Rose says “It is in Daisy.” Daisy says “It is here.” Fern says “It is elsewhere.” Which pot hides the seed?",
    choices: ["Fern", "Rose", "Daisy"], answer: 1,
    hint: "Rose and Daisy make the same claim. Can either of them be telling the truth?",
    why: "Rose and Daisy must both be wrong, so Daisy is empty. Fern's sign must be true, ruling out Fern. That leaves Rose.", minutes: 2
  },
  {
    id: "globe", title: "Escaped animal", theme: 4,
    tip: "An animal's name hides across a space in “The globe arrived late.” Ignore spaces and keep the letters in order without skipping any. Which animal escaped?",
    choices: ["Wolf", "Seal", "Bear"], answer: 2,
    hint: "Try joining the last two letters of one word to the first two of the next.",
    why: "The last two letters of globe are BE. The first two of arrived are AR. Together they spell BEAR.", minutes: 1
  },
  {
    id: "tickets", title: "Ticket inspector", theme: 4,
    tip: "The box office prints the numbers 1 through 25, one number per ticket. How many copies of the digit 2 appear across all the numbers?",
    choices: ["8", "9", "10"], answer: 1,
    hint: "Count the ones column and the tens column separately. Look closely at ticket 22.",
    why: "There are three 2s in the ones column, on 2, 12 and 22. Tickets 20 through 25 add six in the tens column, giving nine in all.", minutes: 2
  },
  {
    id: "program", title: "Torn program", theme: 4,
    tip: "Four acts appear once each. The mime opens. The band plays immediately after the juggler. The dancer performs after the band. Who plays third?",
    choices: ["Band", "Dancer", "Juggler"], answer: 0,
    hint: "The juggler, band and dancer must appear in that order.",
    why: "The mime takes the first spot. Only three places remain for the juggler, band and dancer, so the band takes the third spot.", minutes: 1
  },
  {
    id: "bookmark", title: "Two bookmarks", theme: 4,
    tip: "Nell has just finished page 9 of a 24-page script. Bo has read two pages more than Nell. Both started at page 1 and skipped nothing. What is Bo's next unread page?",
    choices: ["11", "13", "12"], answer: 2,
    hint: "Find the last page Bo finished, then turn the page.",
    why: "Bo has finished 11 pages. The next unread page is 12. The script still has 13 unread pages including that one.", minutes: 1
  },
  {
    id: "bell", title: "The closing bell", theme: 5,
    tip: "A bell strikes four times at equal intervals. From the start of the first strike to the start of the fourth takes 9 seconds. At that pace, how long from the first strike to the seventh?",
    choices: ["18 seconds", "21 seconds", "15 seconds"], answer: 0,
    hint: "Count the silent gaps between strikes. Four strikes make three gaps.",
    why: "Each gap lasts 3 seconds. Seven strikes have six gaps, so the time between the first and last starts is 18 seconds.", minutes: 2
  },
  {
    id: "cups", title: "A pair for tea", theme: 5,
    tip: "A box contains five red, three gold and two blue paper cups. You draw without looking or putting any back. How many must you draw to guarantee at least two of the same color?",
    choices: ["2", "3", "4"], answer: 2,
    hint: "Imagine the first few draws are as unhelpful as possible.",
    why: "The first three might all be different. With only three colors, the fourth cup must match one already drawn.", minutes: 2
  },
  {
    id: "sugar", title: "Where is the cube?", theme: 5,
    tip: "Three upside-down cups sit in a row. A sugar cube starts under the middle cup and moves with it. Swap the middle and left cups, then the two outer cups. Where is the cube?",
    choices: ["Left", "Right", "Middle"], answer: 1,
    hint: "Track only the cup with the cube. The second swap involves the left and right positions.",
    why: "The cube moves from the middle to the left. The second swap takes it from the left to the right.", minutes: 1
  },
  {
    id: "tea", title: "The tea scale", theme: 5,
    tip: "Two identical empty teapots balance six identical empty cups. One of those teapots balances one cup plus a tin of tea. How many empty cups would balance the tin alone?",
    choices: ["2", "3", "4"], answer: 0,
    hint: "Halve both sides of the first balance. Then take one cup off each side of the second.",
    why: "One teapot weighs as much as three cups. A cup and the tin weigh the same as the pot. The tin accounts for the other two cups.", minutes: 2
  }
];
