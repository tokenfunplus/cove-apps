// A fixed clock and explicit expected fields keep this independent of the parser.
export const asOf = new Date(2027, 3, 12, 10, 5);
const groups = [
  [
    'dinner',
    '\u670b\u53cb\u805a\u9910',
    '\u6625\u98ce\u9910\u5385\u6885\u82b1\u5385',
    '\u6587\u534e\u9152\u5e97\u4e09\u697c',
    '18:30',
    '19:00',
    '\u4f18\u60e0\u5238',
    'Friends Dinner',
    'Rose Room',
    'Garden Cafe',
    'coupons',
    '\u5305\u95f4\u5728\u4e8c\u697c\u3002',
    'Our table is upstairs.',
  ],
  [
    'concert',
    '\u6625\u65e5\u6f14\u5531\u4f1a',
    '\u5267\u573a\u4e1c\u95e8',
    '\u4f53\u80b2\u9986\u5357\u95e8',
    '18:45',
    '20:00',
    '\u5b66\u751f\u8bc1',
    'Park Concert',
    'East Gate',
    'South Gate',
    'student ID',
    '\u6f14\u51fa\u65f6\u95f4\u4e0d\u53d8\u3002',
    'Show time unchanged.',
  ],
  [
    'hike',
    '\u5c71\u91ce\u5f92\u6b65',
    '\u7eff\u9053\u5165\u53e3',
    '\u516c\u56ed\u5317\u95e8',
    '07:30',
    '08:30',
    '\u96e8\u8863',
    'Hill Hike',
    'Trail Entrance',
    'North Gate',
    'raincoats',
    '\u5c71\u4e0a\u4f1a\u4e0b\u96e8\u3002',
    'Rain is forecast.',
  ],
  [
    'work',
    '\u6625\u5b63\u56e2\u5efa',
    '\u5927\u5802\u524d\u53f0',
    '\u516c\u53f8\u4fa7\u95e8',
    '09:30',
    '10:00',
    '\u5de5\u724c',
    'Team Outing',
    'Lobby Desk',
    'Side Door',
    'staff badges',
    '\u5927\u5df4\u7edf\u4e00\u51fa\u53d1\u3002',
    'We have a bus.',
  ],
  [
    'sports',
    '\u7fbd\u6bdb\u7403\u6bd4\u8d5b',
    '\u94f6\u661f\u7403\u9986\u4e09\u53f7\u573a',
    '\u94f6\u661f\u7403\u9986\u516d\u53f7\u573a',
    '16:10',
    '17:00',
    '\u7403\u62cd',
    'Badminton Match',
    'Court Three',
    'Court Six',
    'rackets',
    '\u6bcf\u4eba\u4e09\u5341\u5143\u3002',
    'Cost is $12 per player.',
  ],
  [
    'travel',
    '\u6d77\u8fb9\u65c5\u884c',
    '\u9ad8\u94c1\u7ad9\u5357\u5e7f\u573a',
    '\u6c7d\u8f66\u7ad9\u897f\u95e8',
    '06:20',
    '07:15',
    '\u884c\u674e',
    'Coastal Trip',
    'Rail Station',
    'Bus Station',
    'luggage',
    '\u8f66\u6b21\u4e3aG78\u3002',
    'Look for train G78.',
  ],
  [
    'school',
    '\u5bb6\u957f\u4f1a',
    '\u5b66\u6821\u793c\u5802',
    '\u6559\u5b66\u697c\u5165\u53e3',
    '15:00',
    '16:00',
    '\u56de\u6267\u5355',
    'Parent Meeting',
    'School Hall',
    'Main Entrance',
    'forms',
    '\u62a5\u540d\u622a\u6b62\u65e5\u671f\u53e6\u884c\u516c\u5e03\u3002',
    'Please register online.',
  ],
  [
    'discussion',
    '\u8bfb\u4e66\u6d3b\u52a8',
    '\u4e66\u5e97\u95e8\u53e3',
    '\u56fe\u4e66\u9986\u4e00\u697c',
    '13:10',
    '14:00',
    '\u7b14\u8bb0\u672c',
    'Reading Club',
    'Bookstore',
    'Town Library',
    'notebooks',
    '\u4e3b\u6301\u4eba\u5df2\u786e\u8ba4\u3002',
    'The host confirmed.',
  ],
];
const shift = (clock, minutes) => {
  const [h, m] = clock.split(':').map(Number);
  return new Date(Date.UTC(2027, 3, 13, h, m + minutes)).toISOString().slice(11, 16);
};

export function cases() {
  const rows = [];
  for (const [i, group] of groups.entries()) {
    const [category, title, place, next, meet, start, bring, name, here, there, item, zhNote, enNote] = group;
    const date = '2027-04-13';
    const zh = { title, place, meet, date, bring, start, zone: '' };
    const en = { title: name, place: here, meet, date, bring: item, start, zone: '' };
    const begin = [
      '\u5f00\u996d',
      '\u5f00\u6f14',
      '\u5f00\u59cb',
      '\u5f00\u59cb',
      '\u5f00\u8d5b',
      '\u5f00\u59cb',
      '\u5f00\u59cb',
      '\u5f00\u59cb',
    ][i];
    const intro = title + '\uff0c\u660e\u5929' + meet + '\u5728' + place + '\u96c6\u5408\u3002';
    const details = start + begin + '\uff0c\u8bb0\u5f97\u5e26' + bring + '\u3002';
    const english = name + ', tomorrow. Meet at ' + here + ' at ' + meet + '.';
    const more = 'Starts ' + start + '. Bring ' + item + '.';
    function add(label, expected, messages, lang = 'zh', stamp = '09:42') {
      const cn = lang === 'zh';
      const header =
        (cn
          ? ['\u540c\u5b66\u7fa4', '\u5468\u672b\u89c1', '\u90bb\u91cc\u7fa4', '\u5de5\u4f5c\u7fa4'][i % 4]
          : ['Our Group', 'Weekend', 'Friends'][i % 3]) +
        ' (' +
        (6 + i) +
        ')';
      rows.push({
        id: category + '-' + label,
        category,
        lang,
        header,
        stamp,
        expected,
        messages: messages.map((line, j) => ({
          who: j % 3 === 1 ? '' : cn ? (j % 3 ? '\u5c0f\u6797' : '\u7a0b\u4e50') : j % 3 ? 'Leo' : 'Sam',
          line,
        })),
      });
    }

    add('everyday', zh, [intro + '\n' + details, '\u6536\u5230\uff01', zhNote]);
    add('private', en, [english + '\n' + more, 'Great!', 'Private note: door code 4279.'], 'en');
    add('move', { ...zh, place: next }, [
      intro,
      '\u597d\u554a\u3002',
      details,
      '\u5730\u70b9\u6539\u5230' + next + '\u3002',
    ]);
    add('delay', { ...en, meet: shift(meet, 10) }, [english, 'OK!', more, 'Meet 10 minutes later.'], 'en');
    add('change', { ...zh, meet: shift(meet, 15), place: next }, [
      intro,
      '\u77e5\u9053\u5566\u3002',
      details,
      '\u96c6\u5408\u63a8\u8fdf15\u5206\u949f\uff0c\u6539\u5728' + next + '\u96c6\u5408\u3002',
      '\u597d\u7684\uff01',
      '\u79c1\u4eba\u5907\u6ce8\uff1a\u8fdb\u95e8\u5bc6\u78014279\u3002',
    ]);
    add(
      'zone',
      { ...en, zone: 'UTC+08:00' },
      [
        'Event: ' + name + '\nApril 13, 2027. UTC+8.\nMeet at ' + here + ' at ' + meet + '.',
        'Thanks!',
        more,
        enNote,
      ],
      'en',
    );
    add('date', { ...zh, date: '2027-04-14', zone: 'Asia/Shanghai' }, [
      '\u6d3b\u52a8\uff1a' +
        title +
        '\n4\u670814\u65e5\uff0c\u5317\u4eac\u65f6\u95f4' +
        meet +
        '\u96c6\u5408\u3002\n\u5730\u70b9\uff1a' +
        place,
      '\u6ca1\u95ee\u9898\uff01',
      details,
    ]);
    add(
      'venue',
      { ...en, place: there },
      [english + '\n' + more, 'OK!', 'Meet at ' + there + ' instead.'],
      'en',
    );
    add('confirmed', { ...zh, date: '2027-04-15' }, [
      '\u6d3b\u52a8\u540d\u79f0\uff1a' +
        title +
        '\n4\u670815\u65e5\uff0c' +
        meet +
        '\u5728' +
        place +
        '\u78b0\u5934\u3002',
      '\u660e\u767d\u4e86\uff01',
      details,
      '\u624b\u673a\u53f7\uff1a15500009999\u3002',
    ]);
    add('cancel', null, [english + '\n' + more, 'I can make it!', 'Event cancelled.'], 'en');
    add('proposal', null, [
      intro,
      '\u8981\u4e0d' + shift(meet, 15) + '\u5728' + next + '\u89c1\uff1f',
      '\u518d\u5546\u91cf\u4e00\u4e0b\u3002',
    ]);
    add('conflict', null, [english, 'OK', 'Meet at ' + there + ' at ' + shift(meet, -15) + '.'], 'en');
    add(
      'incomplete',
      null,
      [
        [
          '\u805a\u9910\uff0c\u660e\u5929\u5728\u8001\u5730\u65b9\u96c6\u5408\u3002',
          '\u51e0\u70b9\u5230\uff1f',
        ],
        [intro, '\u6f14\u51fa\u6682\u505c\uff0c\u7b49\u901a\u77e5\u3002'],
        [intro, '\u6539\u671f\u4e86\uff0c\u518d\u901a\u77e5\u3002'],
        [intro, '\u6628\u5929\u7684\u6d88\u606f\u5df2\u4f5c\u5e9f\u3002'],
        [intro, '\u4e34\u65f6\u53d6\u6d88\u3002'],
        [
          title + '\uff0c\u660e\u665a23:55\u5728' + place + '\u96c6\u5408\u3002',
          '\u96c6\u5408\u63a8\u8fdf20\u5206\u949f\u3002',
        ],
        [intro, '\u62a5\u540d\u622a\u6b62\u5230\u4eca\u5929\u4e2d\u5348\u3002'],
        [intro, '\u4e5f\u8bb8\u6539\u5230' + next + '\u3002'],
      ][i],
    );
    add(
      'uncertain',
      null,
      [
        [name + ', 04/05/2027. Meet at ' + here + ' at ' + meet + '.'],
        [english, 'It is on hold.'],
        [name + ', tomorrow. Meet at ' + here + ' at 7.'],
        [english, 'Maybe another day?'],
        [english, 'I will be 20 min late.'],
        [english, 'New location TBD.'],
        [english, 'Private note:', 'Bring key 4279.'],
        [english, 'Is that still right?'],
      ][i],
      'en',
    );
  }
  return rows;
}
