// Порядок планов и длительность в секундах. Отсюда же берёт время звук (node timing.mjs → out/timing.json).
export const SHOTS = [['kick', 2], ['play', 2.4], ['roll', 1.6], ['kneel', 2.8], ['dust', 2.6], ['film', 1.6], ['crumbs', 1.8],
  ['table', 2.8], ['halves', 3], ['ate', 2.8], ['days', 5], ['night', 2.8], ['see', 1.6], ['share', 2.8], ['morning', 3], ['palm', 3.4], ['cry', 2.2],
  ['back', 1.8], ['medal', 1.4], ['stop', 1.8], ['loaf', 2.6], ['break', 3], ['boy', 1.4], ['end', 3.8]];
let t = 0; export const timeline = SHOTS.map(([id, d]) => { const s = { id, start: +t.toFixed(3), d }; t += d; return s; }); export const total = +t.toFixed(3);
