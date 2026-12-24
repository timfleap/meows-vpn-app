import { play } from '../../extra/src/player.js';
import timing from '../out/timing.js';
import morning from './morning.js';
import day from './day.js';
import evening from './evening.js';
import night from './night.js';
import cover from './cover.js';
window.cover = () => cover(document.getElementById('c').getContext('2d'));
play({ film: { ...morning, ...day, ...evening, ...night }, timing });
