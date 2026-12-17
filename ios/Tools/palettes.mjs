import * as M from '@material/material-color-utilities';
const {Hct,argbFromHex,MaterialDynamicColors:D,SchemeVibrant,SchemeNeutral,SchemeMonochrome,SchemeTonalSpot}=M;
const seeds=['#6FD321','#14C8D8','#8E7CF0','#FF8A3D','#E8638F','#3D8BFF','#8793A0','#8C8C8C','#4F8A5F','#7A9A82','#00C8C8','#5B52E6'];
const V=SchemeVibrant,styles=[V,V,V,V,V,V,SchemeNeutral,SchemeMonochrome,SchemeTonalSpot,SchemeNeutral,SchemeTonalSpot,SchemeTonalSpot];
const tint=[28,28,30,22,26,32,6,0,14,8,22,0];
const keys=['primary','onPrimary','primaryContainer','onPrimaryContainer','secondaryContainer','onSecondaryContainer','tertiary','onTertiary','tertiaryContainer','onTertiaryContainer','error','onError','errorContainer','onErrorContainer','surface','surfaceContainerLowest','surfaceContainerLow','surfaceContainer','surfaceContainerHigh','surfaceContainerHighest','onSurface','onSurfaceVariant','outline','outlineVariant'];
const hex=a=>'0x'+(a&0xffffff).toString(16).padStart(6,'0').toUpperCase();
const g=(s)=>Object.fromEntries(keys.map(k=>[k,D[k].getArgb(s)]));
const T=(h,c,t)=>Hct.from(h,c,t).toInt();
function light(i){const s=g(new styles[i](Hct.fromInt(argbFromHex(seeds[i])),false,0));const o={...s};
 o.surface=s.surfaceContainer;o.surfaceContainerLow=o.surfaceContainer=o.surfaceContainerHigh=s.surfaceContainerLowest;return o}
function neutral(i){const h=Hct.fromInt(argbFromHex(seeds[i])),col=h.chroma>16;const o=g(new styles[i](h,true,0));
 const n=(t,c=3)=>T(h.hue,col?c:Math.min(c,h.chroma),t),a=(t,c)=>T(h.hue,Math.min(c,h.chroma),t);
 Object.assign(o,{surface:n(6),surfaceContainerLowest:n(4),surfaceContainerLow:n(9),surfaceContainer:n(11),surfaceContainerHigh:n(15),surfaceContainerHighest:n(19),onSurface:n(91,4),onSurfaceVariant:n(68,6),outline:n(50,6),outlineVariant:n(28,6)});
 if(col){o.primaryContainer=o.secondaryContainer=a(25,34);o.onPrimaryContainer=o.onSecondaryContainer=a(88,44)}return o}
function tinted(i){const h=Hct.fromInt(argbFromHex(seeds[i]));const o=g(new styles[i](h,true,0));
 if(i==11)return {...o,primary:0x9A93FF,onPrimary:0x1B1666,primaryContainer:0x332E8C,onPrimaryContainer:0xE2DFFF,secondaryContainer:0x2E2C66,onSecondaryContainer:0xE2E0FF,tertiary:0x8FB4FF,onTertiary:0x0F2A66,tertiaryContainer:0x26407F,onTertiaryContainer:0xD9E5FF,surface:0x12103A,surfaceContainerLowest:0x0E0C2E,surfaceContainerLow:0x191650,surfaceContainer:0x211E5E,surfaceContainerHigh:0x2A2770,surfaceContainerHighest:0x353282,onSurface:0xE6E4FF,onSurfaceVariant:0xA9A6D6,outline:0x7C79B5,outlineVariant:0x3A3779};
 const c=(t,k=1)=>T(h.hue,tint[i]*k,t);
 return Object.assign(o,{surface:c(7),surfaceContainerLowest:c(4),surfaceContainerLow:c(11),surfaceContainer:c(15),surfaceContainerHigh:c(20),surfaceContainerHighest:c(26),onSurface:c(92,.2),onSurfaceVariant:c(76,.4),outline:c(56,.4),outlineVariant:c(30,.6)})}
const line=o=>'        ['+keys.map(k=>hex(o[k])).join(', ')+'],';
const tab=(n,f)=>`    static let ${n}: [[UInt32]] = [\n${seeds.map((_,i)=>line(f(i))).join('\n')}\n    ]`;
console.log(`// Сгенерировано Tools/palettes.mjs (material-color-utilities) по Palettes.kt, NeutralDark.kt и ThemeLayers.kt. Руками не править.
// Порядок цветов: ${keys.join(', ')}
enum PaletteData {
    static let seeds: [UInt32] = [${seeds.map(s=>'0x'+s.slice(1)).join(', ')}]
${tab('light',light)}
${tab('darkNeutral',neutral)}
${tab('darkTinted',tinted)}
}`);
