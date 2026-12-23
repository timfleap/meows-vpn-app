// Проба нового стиля: начало «Последнего звонка» тушью. План монтажа — начало каждого кадра в секундах.
import { play } from '../../ink/src/play.js';
import lines from './lines.js';
import one from './shots-1.js';
import two from './shots-2.js';
play({ film: { ...one, ...two }, lines, total: 36.8, names: { h: 'ГЕНРИ', l: 'ЛИНДА' }, plan: [['clock', 0], ['city', 2.75], ['hall', 4.2], ['ring', 6.68], ['breath', 9.25], ['answer', 12.1], ['ask', 13.86], ['help', 15.6], ['dead', 17.36], ['split', 19.26], ['map', 20.75], ['church', 22.23], ['door', 24.9], ['bed', 27.71], ['voices', 30.2], ['sting', 33.25]] });
