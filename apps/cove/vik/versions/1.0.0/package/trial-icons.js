import { shrines } from './trials.js';
// A different silhouette is readable even in the one-column mobile bag.
const silhouettes = [
  'M12 79 49 37 37 25 49 15 80 43 68 55 58 46 21 82Z M45 29 71 11 87 16 88 25 57 41',
  'M49 8 78 19 87 47 73 78 53 91 19 62 28 36Z M48 10 45 53 80 30 M45 53 30 72 M45 53 66 80',
  'M15 74 15 34 29 34 29 74ZM35 74 35 10 49 10 49 74ZM55 74 55 22 69 22 69 74ZM75 74 75 46 87 46 87 74ZM12 82H89V73H12Z',
  'M48 74Q4 41 17 9Q55 15 52 56Q53 12 90 18Q88 62 59 74L51 89Z M49 70 26 24M57 66 80 33',
  'M15 31 34 13 59 13 85 28Q87 69 35 90Q58 59 36 43Z M39 43 74 32 57 70',
  'M32 11 75 17 60 72 75 87 20 87 30 63Z M31 25 69 42 30 51 63 63 29 72M66 31 31 40',
  'M40 23H60V38Q92 52 73 80L61 87H35Q5 66 40 38ZM35 13H65V24H35ZM24 60Q37 47 51 60T77 60',
  'M10 53 34 20 65 11 91 43 72 74 34 89Z M34 20 59 41 91 43 M59 41 34 89 24 54 59 41 72 74',
  'M14 88 45 56Q25 27 89 9L78 35 63 43 72 43Q67 71 35 70ZM36 69 76 25',
  'M51 88Q12 80 14 44Q21 7 58 12Q94 16 86 54Q77 82 48 69Q23 55 44 36Q68 24 68 49Q64 61 53 51Q44 71 82 76L81 88Z M15 41 39 47 M28 21 46 37M60 12 59 32M83 28 66 38',
];
export const trialIcons = Object.fromEntries(
  shrines.map(({ id, region, stone, glow }) => [
    id,
    ({ gold, paint }) => {
      const shade = paint(
        '#ffffff',
        '#' + glow.toString(16).padStart(6, '0'),
        '#' + stone.toString(16).padStart(6, '0'),
      );
      return (
        '<path d="' +
        silhouettes[region] +
        '" fill="' +
        shade +
        '" stroke="#301e39" stroke-width="6"/><path d="' +
        silhouettes[region] +
        '" fill="' +
        shade +
        '" stroke="' +
        gold +
        '" stroke-width="3.6"/><path d="M71 9 74 21 85 24 74 27 71 39 68 27 57 24 68 21Z" fill="#fffadd"/>'
      );
    },
  ]),
);
