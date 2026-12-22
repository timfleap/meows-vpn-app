// Математика движения: всё — чистые функции времени, поэтому кадры воспроизводимы.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = k => k * k * (3 - 2 * k);
export const ease = (t, a, b) => smooth(prog(t, a, b));
export const back = (t, a, b) => { // выезд с лёгким «перелётом»
  const k = prog(t, a, b) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};
export const wave = (t, period, amp = 1, phase = 0) => Math.sin((t / period + phase) * Math.PI * 2) * amp;
export const blinkAt = (t, times) => times.some(b => t > b && t < b + 0.13);
export const g = (tf, body, extra = '') => `<g transform="${tf}" ${extra}>${body}</g>`;
export const C = {
  lime: '#8dff2a', limeDark: '#3fbf0a', fur: '#20222f', furHi: '#363a50', ink: '#0b1208',
  pink: '#ff8fa3', hood: '#17465c', hoodDark: '#0f3040', cream: '#fff6e6',
};
