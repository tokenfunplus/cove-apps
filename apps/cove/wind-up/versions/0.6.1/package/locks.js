// Dial order is Star, Moon, Heart, Leaf, Sun, Key. Each six-lock set revisits every family.
export const locks = [
  {
    id: 'banners', name: 'Twin Banners', family: 'Mirrors',
    clue: 'Fold the banner in half between the two middle badges. Matching shapes must touch. Fill the three blanks from left to right.',
    diagram: [[0, 5, 2, null, null, null]],
    hint: 'Start at the fold. The first blank touches the Heart.',
    why: 'Heart meets Heart at the fold. Key meets Key one step farther out. The two ends are both Stars.',
    answer: [2, 5, 0]
  },
  {
    id: 'first-bow', name: 'The First Bow', family: 'Parade',
    clue: 'Use each badge once in a new lineup. Sun leads on the left. Leaf marches immediately before Moon. Read the new lineup from left to right.',
    diagram: [[1, 3, 4]],
    hint: 'Treat Leaf and Moon as one pair that marches together.',
    why: 'Sun takes the first spot. The pair has only two spots left, with Leaf ahead of Moon.',
    answer: [4, 3, 1]
  },
  {
    id: 'click', name: 'One Click', family: 'Dials',
    clue: 'The top row is a ring. Move each badge in the lower row one step right along that ring. Wrap from the last symbol to the first.',
    diagram: [[0, 1, 2, 3, 4, 5], [1, 3, 5]],
    hint: 'Find Moon in the top row. Its neighbor on the right is Heart.',
    why: 'Moon moves to Heart. Leaf moves to Sun. Key is last on the ring, so it moves to Star.',
    answer: [2, 4, 0]
  },
  {
    id: 'last-tile', name: 'The Last Tile', family: 'Mosaics',
    clue: 'Each horizontal strip needs one Star, one Leaf and one Heart. Read the three missing tiles from top to bottom.',
    diagram: [[0, 3, null], [3, 2, null], [2, 0, null]],
    hint: 'Look only at the top strip first. Which shape has the painter left out?',
    why: 'Star and Leaf need Heart. Leaf and Heart need Star. Heart and Star need Leaf.',
    answer: [2, 0, 3]
  },
  {
    id: 'single-seats', name: 'Single Seats', family: 'Spotlight',
    clue: 'In each row two guests wear matching badges. Pick the guest with the different badge in each row, starting at the top.',
    diagram: [[5, 5, 4], [2, 1, 2], [3, 0, 0]],
    hint: 'Cover the matching pair in each row. The pair can sit apart.',
    why: 'The two Keys leave Sun. The two Hearts leave Moon. The two Stars leave Leaf.',
    answer: [4, 1, 3]
  },
  {
    id: 'last-car', name: 'The Last Car', family: 'Rails',
    clue: 'At every stop the last car goes to the front. The other cars keep their order. The first two stops are shown. Fill in the third.',
    diagram: [[1, 4, 0], [0, 1, 4], [null, null, null]],
    hint: 'At the second stop the Sun car is at the back.',
    why: 'Sun moves to the front. Star and Moon slide one place right, with Star still ahead of Moon.',
    answer: [4, 0, 1]
  },
  {
    id: 'flags', name: 'The Folded Flags', family: 'Mirrors',
    clue: 'Every flag reads the same from either end. Restore one missing badge per row. Set the dials in order from the top flag down.',
    diagram: [[null, 2, 4, 4, 2, 1], [3, 1, 5, null, 1, 3], [1, null, 4, 4, 5, 1]],
    hint: 'The first position pairs with the sixth, the second with the fifth, and the third with the fourth.',
    why: 'The outer Moon completes the first flag. The middle Key completes the second. Another Key sits one place in from the edge of the third.',
    answer: [1, 5, 5]
  },
  {
    id: 'quiet-queue', name: 'The Quiet Queue', family: 'Parade',
    clue: 'Line up these three badges, using each once. Moon must be left of Key. Heart cannot sit next to Moon. Read the row from left to right.',
    diagram: [[5, 2, 1]],
    hint: 'There is only one way for two guests in a row of three to avoid being neighbors.',
    why: 'Moon and Heart must take the ends. Key is in the middle. Moon must sit on the left, leaving Heart on the right.',
    answer: [1, 5, 2]
  },
  {
    id: 'counterspin', name: 'Counterspin', family: 'Dials',
    clue: 'The top row loops at both ends. Move the two outer badges below two steps right on that ring. Move the middle badge two steps left.',
    diagram: [[0, 1, 2, 3, 4, 5], [3, 2, 0]],
    hint: 'Count the first neighboring badge as step one. Only the middle dial goes left.',
    why: 'Leaf passes Sun to reach Key. Heart goes left past Moon to Star. Star goes right past Moon to Heart.',
    answer: [5, 0, 2]
  },
  {
    id: 'windows', name: 'Tall Windows', family: 'Mosaics',
    clue: 'Each vertical window must contain Moon, Heart and Sun once each. Work down the columns. Enter the blanks in order of their rows, top to bottom.',
    diagram: [[1, 4, null], [null, 2, 1], [4, null, 2]],
    hint: 'The highest blank is in the right window. Look directly below it.',
    why: 'The right window lacks Sun. The left window lacks Heart. The middle window lacks Moon. The blanks occur in that order down the board.',
    answer: [4, 2, 1]
  },
  {
    id: 'vanish', name: 'Vanishing Ink', family: 'Spotlight',
    clue: 'The lower strip names the badges a magician makes vanish from the upper strip. Read the three survivors in their original order.',
    diagram: [[2, 1, 4, 5, 0, 3], [5, 2, 0]],
    hint: 'Mark Key, Heart and Star on the top strip. Keep the spaces between them in mind.',
    why: 'Badges four, one and five disappear. The guests still visible are Moon in second place, Sun in third and Leaf in sixth.',
    answer: [1, 4, 3]
  },
  {
    id: 'crossing', name: 'Crossing Tracks', family: 'Rails',
    clue: 'The train swaps its two left cars at the first crossing, then its two right cars at the next. The first swap is shown. Find the final row.',
    diagram: [[5, 3, 4], [3, 5, 4], [null, null, null]],
    hint: 'Begin the second swap with Leaf at the front. It stays there.',
    why: 'The first swap sends Leaf to the front and Key to the middle. The second trades Key with Sun. Leaf, Sun and Key arrive in that order.',
    answer: [3, 4, 5]
  },
  {
    id: 'backdrop', name: 'Backstage Glass', family: 'Mirrors',
    clue: 'The bottom strip shows the top strip in reverse. Repair the top blank first, then the two lower blanks from left to right.',
    diagram: [[null, 1, 2, 4, 3, 2], [2, null, 4, 2, null, 5]],
    hint: 'Pair the top left corner with the bottom right. Work in from each end.',
    why: 'The last lower badge gives Key for the first upper gap. The fifth and second upper badges give Leaf and Moon for the lower gaps.',
    answer: [5, 3, 1]
  },
  {
    id: 'reserved', name: 'Reserved Seats', family: 'Parade',
    clue: 'Seat all four once. Key is immediately left of Leaf. Sun sits at the right end. Star cannot sit at an end. Read the first three seats from the left.',
    diagram: [[4, 0, 3, 5]],
    hint: 'Leave Sun at the right end. Can the Key and Leaf pair start in seat two?',
    why: 'If Key sat second, Leaf would sit third and Star would be forced to an end. So Key and Leaf go first, then Star and Sun.',
    answer: [5, 3, 0]
  },
  {
    id: 'opposites', name: 'The Half Turn', family: 'Dials',
    clue: 'The top row forms a six-step ring. Move each lower badge halfway around this ring, then read the new badges from right to left.',
    diagram: [[0, 1, 2, 3, 4, 5], [1, 5, 4]],
    hint: 'A half turn covers three steps. Find all three partners before reversing the result.',
    why: 'Moon turns to Sun. Key turns to Heart. Sun turns to Moon. Reading the new strip backward gives Moon, Heart, Sun.',
    answer: [1, 2, 4]
  },
  {
    id: 'glass', name: 'The Glass Ceiling', family: 'Mosaics',
    clue: 'Every row and every column needs exactly one Star, one Leaf and one Key. Read the two upper gaps left to right, then the bottom gap.',
    diagram: [[0, null, null], [3, 5, 0], [5, null, 3]],
    hint: 'The bottom row has only one gap. The right column also has just one.',
    why: 'The bottom needs Star. The right column needs Key at the top. Only Leaf is missing from the top row now. Read Leaf, Key, Star.',
    answer: [3, 5, 0]
  },
  {
    id: 'duets', name: 'Three Duets', family: 'Spotlight',
    clue: 'Number the rows from the top. Find the one badge shared by rows 1 and 2, then by rows 2 and 3, then by rows 3 and 1.',
    diagram: [[0, 5, 4], [3, 2, 5], [4, 1, 2]],
    hint: 'Compare two rows at a time. A shared badge can change its position.',
    why: 'Key links the first two rows. Heart links the last two. Sun joins the bottom row to the top.',
    answer: [5, 2, 4]
  },
  {
    id: 'switch', name: 'Station Switch', family: 'Rails',
    clue: 'Each car position leads to a fixed new position. Row one becomes row two after one switch. Apply the same switch to row three. Read its middle three cars.',
    diagram: [[1, 2, 3, 0, 4], [3, 0, 4, 1, 2], [4, 2, 0, 3, 5]],
    hint: 'Track positions instead of shapes. The first car in row two came from position three.',
    why: 'The switch reads positions 3, 4, 5, 1, 2. Row three becomes Star, Leaf, Key, Sun, Heart. The middle three are Leaf, Key, Sun.',
    answer: [3, 5, 4]
  },
  {
    id: 'partners', name: 'The Mirror Ball', family: 'Mirrors',
    clue: 'Fold the top strip at its center. Badges that touch are partners. Replace each badge in the next row with its partner, then reverse that row.',
    diagram: [[5, 1, 2, 3, 0, 4], [1, 0, 3], [null, null, null]],
    hint: 'Key pairs with Sun at the outer edges. Work inward for the other two pairs.',
    why: 'Moon and Star pair up, as do Heart and Leaf. Substitution gives Star, Moon, Heart. Reverse this to get Heart, Moon, Star.',
    answer: [2, 1, 0]
  },
  {
    id: 'five', name: 'A Full House', family: 'Parade',
    clue: 'Use each guest once. Sun sits two places left of Leaf. Heart is immediately right of Moon. Leaf is somewhere left of Moon. Read the middle three seats.',
    diagram: [[2, 4, 1, 0, 3]],
    hint: 'Leaf needs room for two seats on the left and at least two guests on the right.',
    why: 'Leaf must be third. Sun takes seat one. Moon and Heart fill seats four and five. Star takes the only spare seat, just before Leaf.',
    answer: [0, 3, 1]
  },
  {
    id: 'backwind', name: 'Backwind', family: 'Dials',
    clue: 'Every tick moves all three dials the same fixed distance on the top ring. The middle row becomes the bottom row in one tick. What came one tick before the middle row?',
    diagram: [[0, 1, 2, 3, 4, 5], [3, 5, 2], [5, 1, 4]],
    hint: 'Leaf turns to Key. Count the steps to the right, then undo that move on the middle row.',
    why: 'Each tick goes two steps right, wrapping at the end. Going two left from Leaf, Key and Heart gives Moon, Leaf and Star.',
    answer: [1, 3, 0]
  },
  {
    id: 'scales', name: 'The Brass Scales', family: 'Mosaics',
    clue: 'Star weighs 1, Moon 2, Heart 3, Leaf 4, Sun 5 and Key 6. Each column must weigh 10. Read the blanks from the top row down.',
    diagram: [[0, 5, null], [null, 1, 3], [3, null, 4]],
    hint: 'Start in the right column. Leaf and Sun together weigh 9. What would make 10?',
    why: 'The right column needs 1, the left needs 5 and the middle needs 2. In order of the blanks, these weights mean Star, Sun, Moon.',
    answer: [0, 4, 1]
  },
  {
    id: 'lanterns', name: 'Last Lanterns', family: 'Spotlight',
    clue: 'Three badges occur an odd number of times across the whole board. List them in order of first appearance, reading left to right and top to bottom.',
    diagram: [[1, 3, 0, 4, 1], [3, 2, 5, 4, 0], [2, 1, 5, 2, 0]],
    hint: 'Pair off identical badges, even across rows. Then look back to see where the unpaired shapes first appeared.',
    why: 'Leaf, Sun and Key each appear twice. Moon, Star and Heart each appear three times. Moon appears first, then Star, then Heart.',
    answer: [1, 0, 2]
  },
  {
    id: 'midnight', name: 'Midnight Express', family: 'Rails',
    clue: 'A switch moves each car to a fixed new position. Row one became row two. Row three is another train after the same switch. Find its original first three cars.',
    diagram: [[0, 1, 2, 3, 4, 5], [3, 2, 5, 4, 1, 0], [4, 0, 3, 1, 2, 5]],
    hint: 'Find where Star, Moon and Heart went in row two. Those are the destinations of the original first three cars.',
    why: 'Star ended sixth, Moon fifth and Heart second. Take positions 6, 5 and 2 from the last row to recover Key, Heart and Star.',
    answer: [5, 2, 0]
  }
];

export function unlocks(lock, code) {
  if (!Array.isArray(lock?.answer) || lock.answer.length !== 3 ||
      !Array.isArray(code) || code.length !== 3) return false;
  for (let i = 0; i < 3; i++) {
    const value = code[i];
    if (!Number.isInteger(value) || value < 0 || value > 5 || lock.answer[i] !== value) return false;
  }
  return true;
}
