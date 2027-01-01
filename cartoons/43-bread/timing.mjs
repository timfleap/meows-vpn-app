// node timing.mjs — время планов для звука
import { writeFileSync, mkdirSync } from 'node:fs'; import { timeline, total } from './src/story.js'; mkdirSync('out', { recursive: true }); writeFileSync('out/timing.json', JSON.stringify({ total, shots: timeline })); console.log(total, timeline.map(s => s.id + ' ' + s.start).join(', '));
