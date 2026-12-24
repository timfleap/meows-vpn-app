// Паспорт героев: размеры головы, цвета, приметы. Рисовка — как в «Последнем звонке» (06-last-call/src/people.js).
// w — ширина у висков, cw/cy — щёки, jw/chin — подбородок, ny — нос, my — рот, eh — глаз спокойный..испуганный
const man = { w: 106, top: -142, cw: 98, cy: 102, jw: 60, chin: 152, chy: 173, ex: 47, ew: 29, eh: [13, 22], ir: 15, ny: 66, my: 110, mw: 34, mh: 34, lash: 5, brow: 9 };
const woman = { ...man, cw: 88, jw: 46, eh: [14.5, 22], lash: 7, brow: 4 };
const kid = { ...man, w: 104, top: -140, cw: 101, cy: 76, jw: 54, chin: 118, chy: 138, ex: 47, ew: 32, eh: [20, 27], ir: 18.5, ny: 50, my: 86, mw: 25, mh: 30, lash: 5, brow: 4 };
const KID = ['#f0cdb6', '#cf9f88', '#8c6056', '#463240'];
export const CAST = {
  sergey: { id: 'sergey', f: man, skin: ['#efcdb0', '#cc9d86', '#8a6158', '#42303c'], stubble: 1, lip: '#9b6460', eye: ['#9fb9c4', '#4a6876', '#131c26'], hair: ['#2c211f', '#4a382f'], shoulders: 216, hs: 1 },
  lena: { id: 'lena', f: woman, skin: ['#f3d3bd', '#d3a189', '#8f6257', '#4a3440'], lip: '#b0575c', eye: ['#b0824a', '#6b4526', '#1d120c'], hair: ['#4a271c', '#8a5640'], shoulders: 190, hs: .97 },
  anya: { id: 'anya', f: { ...kid, cw: 96, jw: 49, chin: 124, chy: 144, my: 89, ny: 53, eh: [18.5, 25] }, skin: KID, lip: '#b9696a', eye: ['#8fae86', '#4a6b48', '#16241a'], hair: ['#8a6a3c', '#c9a462'], shoulders: 138, hs: .92 },
  kostya: { id: 'kostya', f: { ...kid, mw: 28 }, skin: KID, freckles: 1, gap: 1, lip: '#a9625c', eye: ['#7fa8cc', '#3a6488', '#131f2e'], hair: ['#4f3826', '#7d5c3c'], shoulders: 132, hs: .92 },
  misha: { id: 'misha', f: { ...kid, eh: [22.5, 28], ir: 20, chin: 112, chy: 132, my: 82, ny: 47, mw: 23 }, skin: ['#f3d8c8', '#d3aa98', '#8f6a64', '#473848'], lip: '#b0706e', eye: ['#b9c6d0', '#667684', '#1a222c'], hair: ['#b39f6e', '#e6d8a8'], shoulders: 122, hs: .92 },
};
