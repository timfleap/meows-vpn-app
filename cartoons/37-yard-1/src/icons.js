// Картинки вместо имён, как на шкафчиках в садике. Поле 100x100 вокруг нуля.
import { el, path } from '../../04-zero-gravity/src/kit.js';
const I = '#2a1236', eye = (g, x, y, r = 4) => el(g, x, y, r, r, I);
export const ICON = {
  sanya: g => { path(g, 'M-40 14 L-46 -4 L-34 -6 L-38 -24 L-24 -20 L-22 -38 L-8 -28 L2 -42 L10 -26 L24 -32 L24 -14 C34 -8 40 4 44 14 C40 30 -30 32 -40 14 Z', '#8a5a3c', I, 5); path(g, 'M12 -10 C28 -10 38 4 46 14 C38 28 14 28 6 22 C0 8 2 -8 12 -10 Z', '#ffdcb0', I, 4.5); eye(g, 22, 4); el(g, 45, 13, 5, 5, I); },
  vera: g => { path(g, 'M-42 14 H42 L28 36 H-28 Z', '#c8553c', I, 5); path(g, 'M-2 -42 V12 M-2 -42 L32 4 H-2 Z', '#fff', I, 5); path(g, 'M-8 -30 L-32 4 H-8 Z', '#6ab4e8', I, 5); },
  artur: g => { path(g, 'M-42 -6 C-20 -14 16 -14 40 -2 C46 6 34 12 20 12 H-34 Z', '#e8eef8', I, 5); path(g, 'M-6 0 L-26 34 H-10 L16 4 Z', '#e8504a', I, 5); path(g, 'M-40 -6 L-46 -28 H-34 L-22 -10 Z', '#e8504a', I, 5); eye(g, 26, -1, 4); },
  zina: g => { path(g, 'M-18 8 Q-10 -30 20 -40 Q16 -10 20 10', null, '#3a8a48', 6); path(g, 'M20 -40 q-26 -6 -34 10 q22 8 34 -10', '#5cc060', I, 4); el(g, -18, 20, 18, 18, '#e8384a', 0, I, 5); el(g, 20, 22, 18, 18, '#e8384a', 0, I, 5); el(g, -24, 14, 5, 5, '#ffb0b0'); },
  ball: g => { el(g, 0, 0, 38, 38, '#4aa0e8', 0, I, 5); path(g, 'M-37 -8 Q0 12 37 -8 L36 12 Q0 32 -36 12 Z', '#fff', I, 4); el(g, -14, -20, 7, 5, '#ffffffaa'); },
  fish: g => { path(g, 'M-20 0 L-44 -22 V22 Z', '#ff8a3c', I, 5); el(g, 8, 0, 32, 22, '#ffb03c', 0, I, 5); eye(g, 22, -4, 5); },
  bear: g => { for (const s of [-1, 1]) el(g, s * 26, -24, 13, 13, '#a8683c', 0, I, 5); el(g, 0, 2, 36, 33, '#c0804c', 0, I, 5); el(g, 0, 14, 15, 11, '#f0d0a0', 0, I, 3); eye(g, -13, -4); eye(g, 13, -4); eye(g, 0, 9, 5); },
  umb: g => { path(g, 'M0 -10 V28 q0 12 -14 8', null, I, 6); path(g, 'M-42 0 C-38 -52 38 -52 42 0 Q28 -10 14 0 Q0 -10 -14 0 Q-28 -10 -42 0 Z', '#b05ae0', I, 5); },
  mush: g => { path(g, 'M-14 0 C-14 20 -20 34 -18 38 H18 C20 34 14 20 14 0 Z', '#fff0d8', I, 5); path(g, 'M-42 4 C-40 -50 40 -50 42 4 Z', '#e8403c', I, 5); for (const [x, y] of [[-18, -14], [8, -26], [22, -8]]) el(g, x, y, 7, 6, '#fff'); },
  leaf: g => { path(g, 'M-30 36 L-10 14', null, I, 6); path(g, 'M-16 20 C-40 -20 -6 -44 38 -40 C44 2 20 34 -16 20 Z', '#6cc850', I, 5); path(g, 'M-10 14 L26 -28', null, '#3a8a38', 4); },
  star: g => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 18 : 42; d += (i ? 'L' : 'M') + Math.cos(a) * r + ' ' + (Math.sin(a) * r + 3); } path(g, d + 'Z', '#ffd040', I, 5); eye(g, -8, 0); eye(g, 8, 0); },
  home: g => { path(g, 'M-28 -4 V36 H28 V-4', '#ffd890', I, 5); path(g, 'M-42 0 L0 -40 L42 0 Z', '#d8584a', I, 5); path(g, 'M-9 36 V12 H9 V36 Z', '#7a4a30', I, 4); },
};
export const NAME = { sanya: 'Ёжик', vera: 'Кораблик', artur: 'Самолётик', zina: 'Вишенка', ball: 'Мячик', fish: 'Рыбка', bear: 'Мишка', umb: 'Зонтик', mush: 'Грибок', leaf: 'Листик', star: 'Звёздочка', home: 'Домик' }, ALL = Object.keys(NAME);
