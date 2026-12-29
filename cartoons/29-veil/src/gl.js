// Один WebGL-холст на все шейдеры: canvas-слой на входе, готовый кадр на выходе. fx('WET', слой, {...}) -> холст для drawImage.
import * as SRC from './shaders.js';
import { H, W } from '../../04-zero-gravity/src/kit.js';
const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }), P = {};
const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
const prog = n => { if (P[n]) return P[n]; const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, SRC.LIB + SRC[n])); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return P[n] = { p, u: k => g.getUniformLocation(p, k) }; };
g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, W, H);
const tex = [0, 1].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; });
export function fx(name, A, { T = 0, p = [0, 0, 0, 0], q = [0, 0, 0, 0] } = {}) {
  const s = prog(name); g.useProgram(s.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex[0]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, A); g.generateMipmap(g.TEXTURE_2D);
  g.uniform1i(s.u('uA'), 0); g.uniform1f(s.u('T'), T); g.uniform4f(s.u('p'), ...p); g.uniform4f(s.u('q'), ...q); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); return c;
}
const L = {}; export const layer = (k, fn, fill) => { const c = L[k] ??= Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; fill ? (x.fillStyle = fill, x.fillRect(0, 0, W, H)) : x.clearRect(0, 0, W, H); x.save(); fn(x); x.restore(); return c; };
export const stamp = (g, cv) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); };
export const flip = (x, _, y, fn) => { x.save(); x.translate(0, y * 2); x.scale(1, -1); fn(x); x.restore(); }; // отражение предмета относительно линии опоры
// мокрый пол: refl рисует перевёрнутую сцену; kind: 0 асфальт, 1 брусчатка, 2 мрамор, 3 вода
export const floor = (g, y, refl, { T, z = 0, kind = 0, pud = .5, cx = 540, rain = 1, lum = 1, x = 0, sky = '#0c1024' }) => stamp(g, fx('WET', layer('refl', refl, sky), { T, p: [y, z, kind, pud], q: [cx, rain, lum, x] }));
