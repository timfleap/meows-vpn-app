// Порядок планов и длительность в секундах. Отсюда же берёт время звук (out/timing.json).
export const SHOTS = [['hook', 2], ['walk', 3.2], ['laugh', 2.6], ['raise', 3], ['screen', 1.8], ['eyes', 2.4], ['up', 2],
  ['orbit', 3.4], ['pals', 3.2], ['alarm', 1.6], ['hit', 1.8], ['torn', 2], ['choice', 1.6], ['unhook', 1], ['leap', 2.2], ['hold', 3], ['push', 2], ['rail', 1.6], ['blink', 3.4], ['tear', 1.8],
  ['back', 2.2], ['answer', 2.6], ['seen', 2], ['lights', 3.6], ['end', 4]];
let t = 0; export const timeline = SHOTS.map(([id, d]) => { const s = { id, start: +t.toFixed(3), d }; t += d; return s; }); export const total = +t.toFixed(3);
