// Сборка первой части.
import { play } from './player.js';
import timing from '../out/timing.js';
import one from './shots-1.js';
import two from './shots-2.js';
import next from './next.js';
play({ film: { ...one, ...two, next }, timing, names: { h: 'ГЕНРИ', l: 'ЛИНДА', d: '???', r: 'РАЦИЯ' }, hard: ['eye', 'next'], bare: ['call'] });
