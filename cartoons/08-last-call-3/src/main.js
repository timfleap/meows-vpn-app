// Сборка третьей части. Проигрыватель, персонажи и церковь — из первой, «следователь» — из второй.
import { play } from '../../06-last-call/src/player.js';
import timing from '../out/timing.js';
import one from './shots-1.js';
import two from './shots-2.js';
import three from './shots-3.js';
play({ film: { ...one, ...two, ...three }, timing, names: {}, bare: ['dial', 'list', 'end'] });
