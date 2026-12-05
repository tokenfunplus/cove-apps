import {uiEnglish, uiPatterns} from './ui-en.js';
import {storyEnglish} from './ferry-log.js';
import {worldEnglish, worldPatterns} from './world-en.js';
import {recordsEnglish, recordsPatterns} from './records-en.js';

const english = new Map(Object.entries({...worldEnglish, ...recordsEnglish, ...uiEnglish, ...storyEnglish}));
const patterns = [...recordsPatterns, ...uiPatterns, ...worldPatterns];
const joins = [
  [/\n+/, '\n'],
  [/(?<=[。！？])\s+(?=\S)/u, ' '],
  [/　+/, ' · '],
  [/ · /, ' · '],
  [/(?<=[。！？])/u, ' '],
  [/、/, ', '],
];
const han = /\p{Script=Han}/u;

// Saves and combat calculations retain their original names and messages. Only
// translate at the point where text is displayed or attached to a conversation.
export function translate(value, locale = 'en') {
  const source = String(value ?? '');
  if (locale === 'zh' || !han.test(source)) return source;
  const message = source.trim();
  if (message !== source) return source.replace(message, () => translate(message));
  if (english.has(message)) return english.get(message);
  for (const [pattern, format] of patterns) {
    const match = pattern.exec(message);
    if (match) return format(match, translate);
  }
  // Independently authored phrases share a text node in the journal and HUD.
  for (const [separator, joiner] of joins) {
    const pieces = message.split(separator);
    if (pieces.length > 1) return pieces.map(piece => translate(piece)).join(joiner);
  }
  return source;
}
