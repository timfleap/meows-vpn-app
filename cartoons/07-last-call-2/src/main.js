// Сборка второй части. Проигрыватель, персонажи и больница — из первой.
import { play } from '../../06-last-call/src/player.js';
import timing from '../out/timing.js';
import one from './shots-1.js';
import two from './shots-2.js';
play({ film: { ...one, ...two }, timing, names: { l: 'ЛИНДА', r: 'СЛЕДОВАТЕЛЬ', d: '???', h: 'ГЕНРИ' }, bare: ['any', 'card'] });
