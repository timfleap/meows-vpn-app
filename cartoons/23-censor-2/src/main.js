// Проигрыватель: план -> пыль, виньетка, зерно -> субтитры. Герои и декорации общие с серией 1, здесь порядок планов.
import { H, W, clamp } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import a from './shots1.js';
import b from './shots2.js';
import c from './shots3.js';
import d from './shots4.js';
import cover from './cover.js';
import timing from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 09…'], ['800 40px MB', 'Привет'], ['800 40px MB', 'Hi 09'], ['400 40px MS', 'Привет'], ['400 40px MS', 'Hi.…']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c, ...d }, L = timing.lines, g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, L.map(l => ({ ...l, who: l.who === 'k' ? 'n' : 'l' })));
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
const said = (...S) => T => S.reduce((s, [t, e]) => s + clamp((T - t) / (e - t)), 0), whole = i => [L[i].start, L[i].end], part = (i, a, b) => [L[i].words[a].t, L[i].words[b].e]; // сколько строк письма уже прочитано
const note = said(...[57, 58, 59, 60, 61, 62, 63].map(whole)), extra = s => ({ seal: { hit: L[2].words[2].t + .12 - s.start }, env: { names: L[22].start - s.start }, seal2: { mine: L[24].start - s.start }, sheet: { upto: said(whole(27), part(28, 0, 2), part(28, 3, 5), whole(29)) }, orlov: { full: L[39].start - s.start }, wife: { mom: L[50].start - s.start }, note1: { upto: note }, note2: { upto: note }, wait: { as: L[67].words[1].t - s.start } })[s.id];
const LOW = new Set(['sheet', 'box', 'note1', 'note2', 'rows', 'wait']); // письмо во весь лист: субтитры ниже последней строки
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#140e18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t: Math.max(0, T - s.start), d: s.end - s.start, m: mouth(T), ...extra(s) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'title') air(g, T, Math.round(T * 30));
  sub(T, LOW.has(s.id) ? 1590 : 1430);
};
window.cover = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.save(); cover(g); g.restore(); };
seek(0); window.ready = true;
