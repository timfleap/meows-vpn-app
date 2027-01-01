// Герои. Бабушка — та самая девочка: те же голубые глаза, мамин платок в горошек и её носовой платок с синей каймой.
const EYES = { iris: '#2f6fb8', iris2: '#8cc8f4' }, A = { skin: '#f4c9ab', dark: '#de967c', dark2: '#a8654e' }, L = { skin: '#f8d8c4', dark: '#e8a58e', dark2: '#b8705a' }, D = { skin: '#c98a62', dark: '#a8643f', dark2: '#7a4428' };
export const GRAN = { skin: '#f0c6a8', dark: '#d8957c', dark2: '#a8654e', ...EYES, old: 1, cut: 'coat', coat: '#8a5a78', weave: 'knit', pants: '#5a463e', shoe: '#3c2a2a', hair: 'short', hairC: '#eceaf0', browC: '#8d8794', brow: .05, hat: 'scarf', hatC: '#ffffff', hatT: 'dots', buttons: [.5, .62, .74, .85], buttonC: '#f2e6d0', lash: 1 };
export const RED = { ...A, coat: '#e0542e', pants: '#2c3350', shoe: '#f4f2f4', hair: 'curly', hairC: '#3a2018', iris: '#5a3a24', iris2: '#a8743e' };
export const GREEN = { ...D, coat: '#2f9a74', pants: '#3a3440', shoe: '#f0c030', hair: 'quiff', hairC: '#1a1214', weave: 'quilt' };
export const YELLOW = { ...L, coat: '#f2b62e', pants: '#4a5a8a', shoe: '#f2f0f4', hair: 'long', hairC: '#b04a2a', lash: 1, freckles: 1, iris: '#3f7a52', iris2: '#8fd09a' };
const MUM = { cut: 'coat', coat: '#8a4a44', pants: '#4a4038', shoe: '#3a2c28', hair: 'short', hairC: '#8a5a34', hat: 'scarf', hatC: '#ffffff', hatT: 'dots', lash: 1, buttons: [.5, .64, .78], iris: '#4a7a5a', iris2: '#9ac8a0' };
export const MUM1 = { ...L, ...MUM }, MUM2 = { ...MUM, skin: '#e6d2c6', dark: '#b98f8c', dark2: '#8a6464', blush: .08, fat: .74, scarf: '#6a6a72' };
export const KID = { ...L, ...EYES, cut: 'jacket', coat: '#a8763e', pants: '#5a4a44', shoe: '#4a342c', hair: 'fringe', hairC: '#c8863e', hat: 'scarf', hatC: '#a9a6ae', hatT: 'knit', hatW: .33, scarf: '#a9a6ae', headK: 1.28, lash: 1, freckles: 1 };
