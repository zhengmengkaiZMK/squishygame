import * as T from 'three';
import { isRare, type Toy } from './catalog';

// Keep the face attached to the rest surface, including during a deep press.
function paintFace(toy: Toy, closed: boolean) {
  const kind = toy.id;
  const rare = isRare(toy);
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  const ink = '#43232a';
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient
  ) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  g.lineCap = 'round';
  g.strokeStyle = ink;
  for (const side of [-1, 1]) {
    const x = 512 + side * 205;
    const cx = x + side * 71;
    if (kind !== 'frog') {
      g.save();
      g.translate(cx, 318);
      g.scale(1, 0.56);
      const blush = g.createRadialGradient(0, 0, 10, 0, 0, 109);
      blush.addColorStop(0, '#ff749fde');
      blush.addColorStop(0.55, '#ff86aabe');
      blush.addColorStop(1, '#ff91a900');
      oval(0, 0, 110, 110, blush);
      g.restore();
      oval(cx - 16, 310, 11, 6, '#fff4eeab');
      oval(cx + 7, 308, 6, 4, '#fff4ee9e');
    }
    if (kind === 'frog') continue;
    if (closed) {
      g.lineWidth = 21;
      g.beginPath();
      g.moveTo(x + side * 35, 195);
      g.lineTo(x - side * 30, 236);
      g.lineTo(x + side * 36, 258);
      g.stroke();
    } else {
      const pupil = g.createLinearGradient(x, 170, x, 290);
      pupil.addColorStop(0, '#281823');
      pupil.addColorStop(0.62, '#3a1b20');
      pupil.addColorStop(1, '#844339');
      oval(x, 236, 46, 57, '#90482c46');
      oval(x, 232, 45, 55, pupil);
      if (rare) {
        oval(x, 230, 52, 61, '#311c51');
        oval(x, 259, 38, 21, kind === 'royal' ? '#b46032' : '#8348b9');
        oval(x - 16, 207, 17, 17, 'white');
        g.fillStyle = '#fff2a6';
        g.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 ? 6 : 17;
          g.lineTo(
            x + 18 + Math.cos((k * Math.PI) / 4) * r,
            232 + Math.sin((k * Math.PI) / 4) * r
          );
        }
        g.fill();
        oval(x - 6, 264, 6, 6, 'white');
      } else oval(x - 13, 209, 14, 15, '#fff');
      if (!rare) oval(x + 16, 245, 7, 7, '#fff9ed');
    }
  }
  if (kind === 'duck') {
    oval(512, 291, 106, 54, '#eb6721');
    oval(512, 282, 106, 47, '#ff9324');
    oval(479, 264, 22, 7, '#ffce69');
  } else {
    g.lineWidth = 17;
    g.beginPath();
    if (
      kind === 'crystal' ||
      kind === 'cat' ||
      kind === 'bunny' ||
      kind === 'sakura'
    ) {
      g.moveTo(433, 271);
      g.bezierCurveTo(433, 317, 500, 321, 512, 273);
      g.bezierCurveTo(524, 321, 591, 317, 591, 271);
      g.stroke();
      oval(512, 264, 21, 14, ink);
    } else {
      g.moveTo(458, 264);
      g.bezierCurveTo(462, 330, 562, 330, 566, 264);
    }
    g.stroke();
  }
  return new T.CanvasTexture(c);
}

const vertexShader = `
#ifdef CUSTOM_MAP
 varying vec2 studioUV;
#endif
uniform float squeeze,grip;
uniform mat3 basis;
uniform vec2 finger, pull;
uniform float ripple;
attribute float cavity;
varying vec3 N,P,rest;
varying vec2 stageXY;
varying float shade;
#ifdef SLOW_PRESS
attribute vec3 pressedPosition,pressedNormal;
uniform float memory;
uniform sampler2D imprint;
uniform float depth, fieldSpan;
varying float indentation;
vec4 samplePad(vec3 q){
 return texture2D(imprint, q.xy/fieldSpan+.5);
}
#endif
vec3 press(vec3 v){
 #ifdef SLOW_PRESS
 vec3 q=basis*v;
 vec4 pad=samplePad(q);
 float front=smoothstep(-.32,.42,q.z);
 float outer=1.-smoothstep(.04,.77,abs(q.z));
 q.x*=1.-grip*(.18+.09*exp(-5.*pow(abs(q.y-finger.y),2.)));
 q.y*=1.+.112*grip;
 q.xy+=pad.gb*(.35+.65*front);
 q.xy-=q.xy*(pad.r*outer*.26);
 q.z-=(pad.r*depth-pad.a)*(.19+.81*front);
 return transpose(basis)*q;
 #else
 v=basis*v;
 float s=squeeze;
 if(grip>0.){
   float h=v.y-finger.y;
   float pad=exp(-h*h*5.);
   float thumb=exp(-pow(abs(abs(v.x)-.57),2.)*18.)*pad*smoothstep(.0,.55,v.z);
   v.x*=1.-grip*(.36+.19*pad);
   v.y*=1.+grip*.204;
   v.z+=grip*(v.z*.21-thumb*.245);
   v.xy+=pull*.19;
   return transpose(basis)*v;
 }
 vec2 d=v.xy-finger;
 float weight=exp(-dot(d,d)*4.5)*smoothstep(-0.6,0.45,v.z);
 float bulge=1.+s*(.32-.26*v.y*v.y);
 v.z*=1.+.16*s;
 v.x*=bulge;
 v.y=(v.y+.76)*(1.-.55*s)-.76;
 v.z-=s*weight*.76;
 v.xy+=d*weight*s*.53;
 v.xy+=pull*(.19+weight*.8);
 v.x+=ripple*sin(v.y*5.+v.z*2.);
 v.z+=ripple*cos(v.x*6.-v.y*5.);
 return transpose(basis)*v;
 #endif
}
void main(){
 #ifdef CUSTOM_MAP
 studioUV=uv;
 #endif
 rest=position;
 vec3 surface=position,n0=normal;
 #ifdef SLOW_PRESS
 surface=mix(position,pressedPosition,memory);
 n0=normalize(mix(normal,pressedNormal,memory));
 indentation=samplePad(basis*surface).r;
 #endif
 vec3 p=press(surface);
 vec3 tangent=normalize(cross(n0,abs(n0.y)<.94?vec3(0,1,0):vec3(1,0,0)));
 vec3 a=press(surface+tangent*.004)-p;
 vec3 b=press(surface+cross(n0,tangent)*.004)-p;
 N=normalMatrix*normalize(cross(a,b));
 shade=cavity;
 P=p;
 stageXY=(modelMatrix*vec4(p,1.)).xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragmentShader = `
#ifdef CUSTOM_MAP
 varying vec2 studioUV;
 uniform sampler2D studioMap;
#endif
varying vec3 N,P,rest;
varying vec2 stageXY;
varying float shade;
uniform vec3 tint;
uniform vec4 face,contacts;
uniform sampler2D features;
uniform float gloss;
uniform float jewel, clock, variant;
#ifdef SLOW_PRESS
varying float indentation;
#endif
uniform float squeeze,grip;
uniform mat3 basis;
void main(){
 vec3 n=normalize(N);
 vec3 l=normalize(vec3(-.53,.79,.46));
 float d=dot(n,l);
 float soft=smoothstep(-.8,.92,d);
 float top=smoothstep(-.77,.85,P.y);
 float rim=pow(1.-max(0.,n.z),3.);
 vec3 base=tint;
 #ifdef CUSTOM_MAP
 base=texture2D(studioMap,studioUV).rgb;
 #endif
 if(jewel>0.){
   float u=clamp(.54-rest.y*.61+sin(rest.x*3.3)*.12,0.,1.);
   vec3 aurora=mix(vec3(.43,.99,1.),vec3(.66,.53,1.),smoothstep(.12,.64,u));
   if(jewel==1.)base=mix(vec3(1.,.96,.49),vec3(1.,.54,.08),u);
   if(jewel==2.)base=mix(aurora,vec3(1.,.65,.95),smoothstep(.56,.97,u));
   if(jewel==3.)base=mix(mix(vec3(1.,.88,.39),vec3(1.,.41,.65),smoothstep(.04,.57,u)),vec3(.66,.32,1.),smoothstep(.44,.98,u));
   if(jewel==4.){
     float band=sin(rest.x*3.+rest.y*5.+rest.z*2.+clock*.55);
     base=mix(vec3(.14,.08,.53),vec3(.65,.23,1.),u);
     base+=vec3(.08,.47,.33)*pow(.5+.5*band,3.)+vec3(.46,.08,.15)*pow(.5-.5*band,4.);
   }
   if(jewel==5.){
     base=mix(vec3(1.,.16,.26),vec3(.73,.014,.23),u);
     float stripe=abs(abs(rest.y+.552)-.119);
     base=mix(base,vec3(1.,.79,.24),1.-smoothstep(.014,.02,stripe));
   }
   if(jewel==6.)base=mix(vec3(.35,1.,.82),vec3(.49,.52,1.),smoothstep(.18,.96,u+.08*sin(clock+rest.x*6.)));
   if(jewel==7.)base=mix(vec3(1.,.88,.91),vec3(1.,.46,.69),u);
   if(jewel==8.)base=mix(vec3(.55,.15,.06),vec3(1.,.62,.23),u);
 }

 #ifdef SPECIAL
 float force=max(squeeze,grip);
 #ifdef SLOW_PRESS
 force=max(force,indentation);
 #endif
 vec3 p=rest;
 #if SPECIAL==1 || SPECIAL==3 || SPECIAL==8
 // Thin irregular shell plates. Pressure exposes the softer centre.
 vec3 q=p*vec3(7.,7.,6.)+.23*sin(p.yzx*11.);
 float vein=abs(sin(q.x+cos(q.y))+cos(q.y+sin(q.z))+sin(q.z+.6*sin(q.x)));
 #if SPECIAL==8
 float lava=sin(p.y*6.+p.x*3.+clock*1.6);
 base=mix(vec3(1.,.23,.02),vec3(1.,.92,.16),.48+.43*lava);
 base=mix(base,vec3(.19,.055,.15)+.11*vein,smoothstep(.19+.69*force,.29+.69*force,vein));
 #else
 float crack=1.-smoothstep(.016,.05+.34*force,vein);
 base=mix(base,SPECIAL==1?vec3(.86,1.,1.):vec3(.96,.57,.1),crack*(.3+.7*force));
 #if SPECIAL==3
 float yolk=smoothstep(.21,.7,force);
 base=mix(base,vec3(1.,.67,.065),yolk);
 #else
 base=mix(base,vec3(.13,.52,.96),smoothstep(.02,.78,-p.y+.05*cos(p.x*5.)));
 #endif
 #endif
 #elif SPECIAL==2
 base*=.96+.04*cos(p.x*19.63);
 #elif SPECIAL==6
 float gleam=sin(4.6*(p.x+.43*p.y)+n.x*3.+clock*.68);
 base=mix(vec3(.99,.47,.018),vec3(1.,.95,.43),.45+.32*gleam+.19*n.y);
 base+=vec3(.38,.28,.19)*pow(abs(gleam),15.);
 #elif SPECIAL==7
 base=mix(vec3(.37,.22,.98),vec3(.28,1.,1.),smoothstep(-.65,.57,p.y+.2*sin(p.x*6.)));
 base+=.15*abs(sin(12.*p.x+9.*p.y+4.*p.z));
 #elif SPECIAL==9
 base=.7+.27*cos(vec3(0.,2.,4.)+variant+p.y*1.45);
 #elif SPECIAL==10
 float nebula=sin(p.y*4.+sin(3.2*p.x+2.*p.z)+clock*.37);
 base=mix(vec3(.18,.08,.55),vec3(.75,.28,1.),.48+.48*nebula);
 base=mix(base,vec3(.1,.96,1.),pow(1.-max(n.z,0.),1.26)+.48*smoothstep(.5,.9,-p.y));
 #elif SPECIAL==11
 base=.77+.22*cos(vec3(0.,2.3,4.2)+variant+4.*p.y+sin(p.x*4.3+p.z*2.));
 #endif
 #endif
 vec3 col=base*mix(vec3(.83,.65,.62),vec3(1.0,1.012,1.03),soft*.78+top*.22);
 col+=vec3(.11,.085,.12)*(1.-smoothstep(-1.,-.4,n.y));
 col*=mix(vec3(1.,.83,.69)*.84,vec3(1.),shade);
 col+=rim*vec3(.19,.19,.18)*(.4+top);
 col+=vec3(.14,.12,.14)*pow(max(0.,dot(n,normalize(vec3(.79,.48,-.26)))),3.);
 float spec=max(0.,dot(n,normalize(vec3(-.44,.65,.69))));
 col+=gloss*(.19*pow(spec,12.)+.27*pow(spec,86.)+.12*pow(max(0.,dot(n,normalize(vec3(.52,.42,.76)))),42.));
 #ifdef JELLY
 col=mix(col,base*.92+vec3(.06,.08,.1),.18);
 col+=pow(1.-max(n.z,0.),2.)*vec3(.16,.32,.42)+pow(max(0.,dot(n,normalize(vec3(.22,.81,.55)))),55.)*.42;
 #endif
 if(jewel!=0.){
   vec2 grid=rest.xy*27.;
   float seed=fract(sin(dot(floor(grid),vec2(127.1,311.7)))*43758.545);
   vec2 spark=abs(fract(grid)-.5);
   float shine=1.-smoothstep(.0,.36,spark.x+spark.y+spark.x*spark.y*36.);
   col+=step(.922,seed)*shine*(1.4+.8*sin(11.*n.x+16.*seed+clock*3.));
   if(jewel>=4. && jewel<=6.){
     vec2 dust=rest.xy*6.+rest.z*.4;
     float phase=fract(sin(dot(floor(dust),vec2(27.7,84.1)))*42651.73);
     vec2 p=abs(fract(dust)-.5);
     float flare=pow(.5+.5*sin(clock*3.+phase*31.),3.);
     col+=vec3(1.,.94,.68)*step(.68,phase)*(1.-smoothstep(.01,.5,p.x+p.y+p.x*p.y*38.))*flare*2.3;
   }
   col+=vec3(.28,.36,.41)*pow(1.-abs(n.z),1.9);
   col+=.4*pow(max(0.,dot(n,normalize(vec3(.32,.75,.59)))),96.);
 }
 if(face.z>0. && rest.z>.0) {
  vec2 uv=vec2(.5)+vec2(rest.x-face.x,face.y-rest.y)*vec2(1.,2.)/face.z;
  if(all(greaterThan(uv,vec2(0))) && all(lessThan(uv,vec2(1)))){
    vec4 f=texture2D(features,vec2(uv.x,1.-uv.y));
    col=mix(col,f.rgb,f.a);
  }
 }
 #ifdef SLOW_PRESS
 col*=1.-indentation*vec3(.21,.26,.31);
 #endif
 if(grip>0.){
   vec2 delta=stageXY-(stageXY.x<0.?contacts.xy:contacts.zw);
   delta.y+=.048;
   float contact=1.-smoothstep(.055,.265,dot(delta,delta)*3.);
   col*=1.-vec3(.155,.22,.245)*grip*contact;
 }
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5)*.017;
 gl_FragColor=vec4(col,1.);
}`;
type Point = [number, number, number, number?];
const pi = Math.PI;
const { sin, cos, pow, abs } = Math;
export function makeToy(
  toy: Toy,
  pad?: { texture: T.Texture; depth: number; span: number },
  studio?: import('./studio-mesh').StudioMesh
) {
  const finish =
    [
      'soap',
      'butter',
      'egg',
      '',
      '',
      'goldcube',
      'crystal',
      'magma',
      'puff',
      'drop',
      'mysterybao',
    ].indexOf(toy.id) + 1;
  const variant = Math.random() * 2 * pi;
  const group = new T.Group();
  const maps = [paintFace(toy, false), paintFace(toy, true)];
  const uniforms = {
    clock: { value: 0 },
    squeeze: { value: 0 },
    grip: { value: 0 },
    contacts: { value: new T.Vector4() },
    memory: { value: 0 },
    basis: { value: new T.Matrix3() },
    finger: { value: new T.Vector2() },
    pull: { value: new T.Vector2() },
    ripple: { value: 0 },
    features: { value: maps[0] },
  };
  // Periodic surface. Shared seam vertices keep the normals continuous.
  function surface(
    fn: (a: number, t: number) => Point,
    color: number,
    faceY = 0,
    faceWidth = 0,
    gloss = 1,
    n = 56,
    m = 36
  ) {
    const geo = new T.BufferGeometry();
    const xyz = [],
      occlusion = [],
      indices = [];
    for (let j = 0; j <= m; j++) {
      for (let i = 0; i < n; i++) {
        const [x, y, z, ao = 1] = fn((2 * pi * i) / n, j / m);
        xyz.push(x, y, z);
        occlusion.push(ao);
        if (j < m) {
          const a = j * n + i,
            b = j * n + ((i + 1) % n);
          indices.push(a, b, a + n, b, b + n, a + n);
        }
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('cavity', new T.Float32BufferAttribute(occlusion, 1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    attach(geo, color, faceY, faceWidth, gloss);
  }
  function attach(
    geo: T.BufferGeometry,
    color: number,
    faceY: number,
    faceWidth: number,
    gloss: number,
    map?: T.Texture
  ) {
    if (pad) {
      geo.setAttribute('pressedPosition', geo.getAttribute('position').clone());
      geo.setAttribute('pressedNormal', geo.getAttribute('normal').clone());
    }
    const mat = new T.ShaderMaterial({
      defines: {
        ...(map ? { CUSTOM_MAP: 1 } : {}),
        ...(studio?.finish === 'Crystal jelly' ? { JELLY: 1 } : {}),
        ...(pad ? { SLOW_PRESS: 1 } : {}),
        ...(finish && (faceWidth || (finish === 7 && color === toy.tint))
          ? { SPECIAL: finish }
          : {}),
      },
      vertexShader,
      fragmentShader,
      uniforms: {
        ...uniforms,
        ...(map ? { studioMap: { value: map } } : {}),
        ...(pad
          ? {
              imprint: { value: pad.texture },
              depth: { value: pad.depth },
              fieldSpan: { value: pad.span },
            }
          : {}),
        face: { value: new T.Vector4(0, faceY, faceWidth, 0) },
        tint: { value: new T.Color(color).convertLinearToSRGB() },
        gloss: { value: studio?.finish === 'Crystal jelly' ? 1.85 : gloss },
        variant: { value: variant },
        jewel: {
          value:
            studio?.finish === 'Glitter'
              ? -1
              : faceWidth && isRare(toy)
                ? toy.jewel
                : faceWidth && [6, 7, 10, 11].includes(finish)
                  ? -1
                  : 0,
        },
      },
    });
    group.add(new T.Mesh(geo, mat));
  }
  function ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    tilt = 0,
    gloss = 1
  ) {
    surface(
      (a, t) => {
        const v = pi * (t - 0.5),
          dx = w * sin(a) * cos(v),
          dy = h * sin(v);
        return [
          x + dx * cos(tilt) - dy * sin(tilt),
          y + dy * cos(tilt) + dx * sin(tilt),
          z + d * cos(v) * cos(a),
        ];
      },
      color,
      0,
      0,
      gloss,
      32,
      22
    );
  }
  const color = toy.tint;
  function star(
    cx: number,
    cy: number,
    cz: number,
    size: number,
    tint: number,
    main = false
  ) {
    surface(
      (a, t) => {
        const b = pi * (t - 0.5),
          f = cos(b);
        const r = size * f * (0.8 + 0.21 * cos(5 * a) * f * f);
        return [cx + sin(a) * r, cy + cos(a) * r, cz - size * 0.52 * sin(b), 1];
      },
      tint,
      cy,
      main ? 1.48 : 0,
      1.6,
      main ? 150 : 40,
      main ? 70 : 19
    );
  }
  if (studio?.parts) {
    for (const { geo, map } of studio.parts) {
      const part = geo.clone();
      part.setAttribute(
        'cavity',
        new T.BufferAttribute(
          new Float32Array(part.attributes.position.count).fill(1),
          1
        )
      );
      attach(part, 0xffffff, 0, 0, 1, map);
    }
    return result();
  }
  if (studio?.sample && !['golden-bao', 'strawberry'].includes(studio.sample)) {
    // Hand-sculpted practice toys, kept separate from generated samples.
    const kind = studio.sample;
    if (kind === 'sailor') {
      const skin = 0xffc599,
        hair = 0x743922,
        jacket = 0x2763bf,
        gold = 0xffbf21;
      // The face, cap and clothes all follow the same pressure field.
      ball(0, -0.62, 0, 0.48, 0.39, 0.39, jacket);
      ball(0, 0.11, -0.14, 0.765, 0.66, 0.635, hair);
      surface(
        (a, t) => {
          const v = pi * (t - 0.5),
            r = cos(v) * (1 - 0.08 * sin(v));
          return [
            0.72 * r * sin(a),
            0.082 + 0.59 * sin(v),
            0.085 + 0.61 * r * cos(a),
          ];
        },
        skin,
        0.025,
        1.37,
        0.94,
        100,
        64
      );
      for (const side of [-1, 1]) {
        ball(side * 0.71, 0.03, 0.035, 0.117, 0.145, 0.1, skin);
        ball(side * 0.655, 0.24, 0.296, 0.112, 0.245, 0.096, hair, side * 0.21);
        ball(side * 0.24, -0.93, 0.13, 0.193, 0.135, 0.215, 0x183a72);
        ball(
          side * 0.46,
          -0.605,
          0.025,
          0.143,
          0.237,
          0.163,
          jacket,
          side * 0.49
        );
        ball(side * 0.526, -0.756, 0.086, 0.133, 0.129, 0.138, skin);
        ball(
          side * 0.18,
          -0.514,
          0.323,
          0.206,
          0.068,
          0.068,
          gold,
          side * 0.42
        );
        ball(
          side * 0.088,
          -0.715,
          0.378,
          0.061,
          0.147,
          0.047,
          gold,
          side * 0.54
        );
        ball(side * 0.291, -0.675, 0.305, 0.036, 0.037, 0.029, gold);
      }
      ball(0, -0.602, 0.406, 0.099, 0.09, 0.062, 0xffab18);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.206;
        ball(
          x,
          0.413 + 0.022 * Math.cos(3 * i),
          0.538 - x * x * 0.56,
          0.155,
          0.208,
          0.105,
          i % 2 ? 0x884224 : hair,
          -0.34 + i * 0.2
        );
      }
      ball(0, 0.53, -0.038, 0.743, 0.497, 0.675, 0x00aec3);
      surface(
        (a, t) => {
          const v = pi * (t - 0.5),
            r = 0.677 + 0.134 * cos(v) + 0.007 * cos(42 * a);
          return [r * sin(a), 0.55 + 0.145 * sin(v), r * cos(a) * 0.96 - 0.018];
        },
        0x11c7d6,
        0,
        0,
        1.12,
        190,
        24
      );
      star(0, 0.57, 0.76, 0.16, 0xffca19);
      return result();
    }
    if (kind === 'star') star(0, 0, 0, 1.09, 0xffbd51, true);
    else {
      const cat = kind === 'orange-cat',
        chick = kind === 'chick';
      const fur = cat ? 0xffce93 : chick ? 0xffdd55 : 0xf0faff;
      surface(
        (a, t) => {
          const v = pi * (t - 0.5),
            r = cos(v) * (1 - 0.14 * sin(v));
          return [0.93 * r * sin(a), 0.79 * sin(v) - 0.06, 0.82 * r * cos(a)];
        },
        fur,
        0.02,
        1.52,
        1.13,
        112,
        76
      );
      for (const sign of [-1, 1]) {
        if (cat) {
          ball(0.56 * sign, 0.55, 0, 0.26, 0.41, 0.24, 0xe58a46, -sign * 0.49);
          ball(
            0.56 * sign,
            0.57,
            0.12,
            0.16,
            0.27,
            0.15,
            0xffb5bb,
            -sign * 0.49
          );
          ball(0.44 * sign, -0.63, 0.47, 0.21, 0.18, 0.2, fur);
          ball(
            0.48 * sign,
            0.44,
            0.474,
            0.174,
            0.175,
            0.082,
            0xeaa063,
            sign * 0.32
          );
        } else {
          ball(0.88 * sign, -0.25, 0, 0.18, 0.33, 0.22, fur, sign * 0.6);
          ball(
            0.38 * sign,
            -0.72,
            0.13,
            0.22,
            0.12,
            0.29,
            chick ? 0xff9943 : 0xb6defe
          );
        }
      }
      if (cat) ball(0.72, -0.42, -0.48, 0.19, 0.52, 0.17, 0xf39a4f, -0.72);
      if (chick) {
        ball(0, -0.025, 0.825, 0.15, 0.083, 0.108, 0xff9236);
        ball(0, 0.74, 0, 0.082, 0.2, 0.077, 0xffac30, -0.45);
        ball(-0.09, 0.74, 0, 0.079, 0.147, 0.076, 0xffbd38, 0.53);
      }
      if (kind === 'seal') ball(0, 0.07, 0.823, 0.07, 0.048, 0.041, 0x433b63);
    }
    return result();
  }
  switch (toy.id) {
    case 'noel': {
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = 0.855 * cos(b);
          return [r * sin(a), -0.12 + 0.85 * sin(b), r * cos(a)];
        },
        color,
        -0.03,
        1.56,
        1.85,
        88,
        60
      );
      // Gilded hanging loop and a fluted metal cap.
      surface(
        (a, t) => {
          const b = pi * 2 * t,
            r = 0.165 + 0.039 * cos(b);
          return [r * sin(a), 0.91 + r * cos(a), -0.06 - 0.039 * sin(b)];
        },
        0xffb632,
        0,
        0,
        2,
        48,
        16
      );
      surface(
        (a, t) => {
          const r = (0.19 + 0.012 * cos(18 * a)) * (1 - 0.17 * t);
          return [r * sin(a), 0.637 + 0.231 * t, r * cos(a)];
        },
        0xffc43d,
        0,
        0,
        2,
        90,
        10
      );
      ball(0, 0.854, 0, 0.181, 0.034, 0.181, 0xffd85e);
      for (const side of [-1, 1]) {
        ball(
          0.28 * side,
          0.495,
          0.59,
          0.102,
          0.244,
          0.063,
          0xbb0c3b,
          0.54 * side
        );
        ball(
          0.245 * side,
          0.69,
          0.56,
          0.246,
          0.181,
          0.103,
          0xee1342,
          0.39 * side,
          1.5
        );
        ball(
          0.29 * side,
          0.661,
          0.637,
          0.163,
          0.079,
          0.052,
          0x930f40,
          0.37 * side
        );
        ball(
          0.273 * side,
          0.701,
          0.669,
          0.173,
          0.053,
          0.05,
          0xff4362,
          0.41 * side
        );
      }
      ball(0, 0.623, 0.68, 0.144, 0.136, 0.1, 0xffb918, 0, 1.6);
      star(0, 0.63, 0.775, 0.107, 0xfff7ac);
      for (let i = 0; i < 12; i++) {
        const a = (pi * i) / 6;
        const pearl = i % 2 === 1;
        ball(
          0.738 * sin(a),
          -0.552,
          0.738 * cos(a),
          pearl ? 0.036 : 0.084,
          pearl ? 0.036 : 0.083,
          pearl ? 0.036 : 0.084,
          0xffd344,
          0,
          1.8
        );
        if (!pearl && cos(a) > 0.2)
          star(0.756 * sin(a), -0.548, 0.756 * cos(a) + 0.059, 0.106, 0xfff5ab);
      }
      break;
    }
    case 'aurora': {
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = cos(b) ** 0.82 * (0.835 - 0.105 * sin(b));
          return [r * sin(a), -0.11 + 0.817 * sin(b), r * cos(a)];
        },
        color,
        -0.038,
        1.43,
        1.25,
        92,
        58
      );
      for (const side of [-1, 1]) {
        // Curved horns with a taper toward the tip.
        surface(
          (a, t) => {
            const r = 0.18 * (1 - t) ** 0.66;
            return [
              side * (0.4 + 0.266 * sin(t * pi * 0.85)) + r * sin(a),
              0.442 + 0.626 * t,
              0.04 + r * cos(a) - 0.135 * t,
            ];
          },
          0xffc551,
          0,
          0,
          1.7,
          32,
          22
        );
        for (let j = 0; j < 3; j++) {
          ball(
            (0.82 + 0.047 * j) * side,
            0.31 - 0.215 * j,
            -0.092,
            0.165 - 0.012 * j,
            0.413 - 0.052 * j,
            0.13,
            j === 1 ? 0x9b78fb : 0xc1a1ff,
            side * (-0.78 - 0.42 * j)
          );
        }
        ball(
          0.508 * side,
          -0.733,
          0.388,
          0.237,
          0.213,
          0.28,
          0x75e9e5,
          0.25 * side
        );
        ball(
          0.719 * side,
          -0.41,
          0.51,
          0.132,
          0.215,
          0.142,
          0x56ccda,
          -0.33 * side
        );
        ball(0.533 * side, 0.32, 0.53, 0.041, 0.055, 0.045, 0xe2fcff);
        ball(0.435 * side, 0.407, 0.54, 0.034, 0.044, 0.041, 0xe2fcff);
      }
      ball(0, 0.68, 0, 0.126, 0.174, 0.162, 0x9277f6);
      ball(0, 0.373, 0.7, 0.115, 0.154, 0.073, 0xffc441);
      ball(0, 0.376, 0.741, 0.076, 0.115, 0.058, 0xc262fc, 0, 2.15);
      ball(0, -0.59, 0.62, 0.341, 0.285, 0.153, 0xffefc3);
      break;
    }
    case 'holly': {
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r =
              cos(b) ** 0.43 *
              (0.866 - 0.112 * sin(b)) *
              (1 + 0.035 * cos(a * 12));
          return [r * sin(a), -0.165 + 0.694 * sin(b), r * cos(a)];
        },
        color,
        -0.167,
        1.59,
        1.1,
        108,
        62
      );
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = cos(b) ** 0.68 * 0.826;
          const drip = (0.5 + 0.5 * cos(10 * a + sin(a * 3))) ** 2;
          return [
            r * sin(a),
            0.386 + 0.258 * sin(b) - (0.077 + 0.211 * drip) * cos(b) ** 3,
            r * cos(a),
          ];
        },
        0xfff7dc,
        0,
        0,
        1.2,
        130,
        44
      );
      for (const side of [-1, 1]) {
        ball(
          0.37 * side,
          0.74,
          0.02,
          0.325,
          0.135,
          0.102,
          0x159d75,
          side * 0.455
        );
        ball(
          0.405 * side,
          0.668,
          0.041,
          0.268,
          0.107,
          0.11,
          0x32c38b,
          side * 0.026
        );
        ball(0.142 * side, 0.71, 0.246, 0.148, 0.152, 0.16, 0xef2147, 0, 1.6);
        ball(0.595 * side, -0.769, 0.44, 0.234, 0.142, 0.206, 0xec9945);
        for (let i = 0; i < 3; i++)
          ball(
            side * (0.295 + 0.17 * i),
            -0.554 + i * 0.041,
            0.875 - i * 0.088,
            0.04,
            0.04,
            0.041,
            0xffdda4
          );
      }
      ball(0, 0.889, 0.095, 0.166, 0.173, 0.163, 0xf33748, 0, 1.6);
      break;
    }
    case 'nova':
      star(0, 0, 0, 1.06, color, true);
      // Tilted gold orbit, passing behind the upper arms and under the smile.
      surface(
        (a, t) => {
          const b = t * 2 * pi,
            r = 1.086 + 0.033 * cos(b);
          const x = sin(a) * r,
            y = -0.36 * cos(a) + 0.033 * sin(b);
          return [x * 0.958 - y * 0.285, x * 0.285 + y * 0.958, cos(a) * r];
        },
        0xffcf44,
        0,
        0,
        2,
        112,
        14
      );
      star(-0.95, -0.49, 0.47, 0.15, 0xffe73c);
      ball(0.99, 0.171, 0.4, 0.09, 0.09, 0.09, 0xffdd38, 0, 2);
      ball(0.82, 0.03, 0.73, 0.044, 0.044, 0.044, 0xfff6ad);
      star(0.5, 0.32, 0.39, 0.113, 0xffef8b);
      break;
    case 'prism':
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = 0.813 * pow(cos(b), 0.88) * (1 - 0.12 * sin(b));
          return [
            r * sin(a),
            -0.193 + Math.SQRT1_2 * sin(b),
            0.91 * r * cos(a),
          ];
        },
        color,
        -0.18,
        1.56,
        1.45,
        108,
        62
      );
      for (const side of [-1, 1]) {
        ball(
          side * 0.56,
          0.436,
          0,
          0.198,
          0.366,
          0.157,
          0xb9f5ff,
          -side * 0.46
        );
        ball(
          side * 0.582,
          0.5,
          0.106,
          0.118,
          0.218,
          0.066,
          0xffa1d8,
          -side * 0.46
        );
        for (let i = 0; i < 3; i++) {
          ball(
            side * (0.895 - i * 0.029),
            0.006 - i * 0.193,
            -0.06,
            0.136,
            0.37 - i * 0.052,
            0.163,
            [0xfffafc, 0xffe6fe, 0xe0eeff][i],
            -side * (0.74 + i * 0.34),
            1.65
          );
        }
      }
      surface(
        (a, t) => {
          const r = 0.18 * pow(1 - t, 0.77) * (1 + 0.116 * cos(a + 26 * t));
          return [r * sin(a), 0.432 + 0.716 * t, 0.14 + cos(a) * r];
        },
        0xffcc34,
        0,
        0,
        2,
        56,
        70
      );
      for (let i = 0; i < 4; i++) {
        ball(
          -0.32 + i * 0.198,
          0.415 + 0.065 * sin(i * 1.6),
          0.36 + i * 0.026,
          0.153,
          0.269 - i * 0.007,
          0.173,
          [0xff73b1, 0xffcc61, 0x74fff0, 0xbf90ff][i],
          -0.73,
          1.55
        );
      }
      star(-0.54, 0.224, 0.482, 0.136, 0xffeb5b);
      break;
    case 'soap':
    case 'butter':
    case 'goldcube': {
      const soap = toy.id === 'soap',
        cube = toy.id === 'goldcube';
      const w = cube ? 0.773 : 1.04,
        h = cube ? 0.773 : soap ? 0.63 : 0.51,
        d = cube ? 0.773 : soap ? 0.56 : 0.61;
      const curve = (x: number) =>
        Math.sign(x) * pow(abs(x), soap ? 0.49 : cube ? 0.34 : 0.24);
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = curve(cos(b));
          return [
            w * r * curve(sin(a)),
            h * curve(sin(b)),
            d * r * curve(cos(a)),
          ];
        },
        color,
        0,
        1.54,
        cube ? 2.45 : 1.3,
        112,
        74
      );
      if (soap) {
        for (const [x, y, z, r] of [
          [-0.65, 0.59, 0.12, 0.23],
          [-0.42, 0.69, 0.1, 0.136],
          [-0.32, 0.59, 0.24, 0.112],
          [0.72, 0.55, 0.11, 0.144],
          [0.63, 0.72, 0.05, 0.067],
        ]) {
          ball(x, y, z, r, r, r, 0xe1ffff, 0, 2.1);
          ball(
            x - r * 0.26,
            y + r * 0.42,
            z + 0.86 * r,
            0.2 * r,
            0.145 * r,
            0.08 * r,
            0xffffff
          );
        }
      } else if (cube) {
        star(-0.51, 0.51, 0.77, 0.16, 0xfff5a0);
        star(0.52, -0.44, 0.78, 0.09, 0xfffadd);
      } else {
        for (let i = 0; i < 5; i++)
          ball((i - 2) * 0.32, 0.503, 0, 0.016, 0.016, 0.42, 0xe7aa37, 0, 0.3);
      }
      break;
    }
    case 'egg':
    case 'magma':
    case 'drop': {
      const drop = toy.id === 'drop',
        egg = toy.id === 'egg';
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            s = sin(b);
          const r = drop
            ? 0.818 * pow(cos(b), 1.12) * (1 - 0.48 * s)
            : egg
              ? 0.808 * cos(b) * (1 - 0.2 * s)
              : 0.934 * cos(b);
          return [
            r * sin(a) + (drop ? 0.24 * pow(Math.max(s, 0), 4) : 0),
            (drop ? 1.052 : egg ? 1.01 : 0.934) * s,
            r * cos(a),
          ];
        },
        color,
        drop ? -0.32 : egg ? -0.116 : -0.02,
        drop ? 1.56 : 1.53,
        egg ? 0.82 : 2.26,
        104,
        76
      );
      if (drop) {
        star(-0.41, 0.14, 0.63, 0.115, 0xfcf5a3);
        star(0.42, 0.028, 0.714, 0.066, 0xc9ffff);
      }
      break;
    }
    case 'capy': {
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = 0.862 * pow(cos(b), 0.74) * (1 - 0.09 * sin(b));
          return [r * sin(a), -0.14 + 0.715 * sin(b), r * cos(a) * 0.9];
        },
        color,
        -0.01,
        2.05,
        0.42,
        84,
        54
      );
      for (const side of [-1, 1]) {
        ball(
          side * 0.625,
          0.43,
          -0.09,
          0.17,
          0.2,
          0.125,
          0x99512d,
          -side * 0.5
        );
        ball(
          side * 0.63,
          0.46,
          0.005,
          0.099,
          0.12,
          0.048,
          0x673728,
          -side * 0.5
        );
        ball(
          side * 0.52,
          -0.602,
          0.466,
          0.166,
          0.228,
          0.134,
          0xae683b,
          side * 0.55,
          0.32
        );
      }
      ball(0, -0.171, 0.748, 0.338, 0.25, 0.121, 0x8a4930, 0, 0.28);
      ball(0, -0.11, 0.864, 0.141, 0.062, 0.04, 0x392027);
      ball(0, -0.187, 0.868, 0.015, 0.061, 0.01, 0x392027);
      ball(0.046, 0.738, 0, 0.322, 0.274, 0.301, 0xff8a13);
      ball(0.15, 1.009, 0, 0.157, 0.055, 0.082, 0x60b856, 0.37);
      break;
    }
    case 'paw': {
      ball(0, -0.263, -0.02, 0.866, 0.67, 0.495, color);
      for (const side of [-1, 1]) {
        for (const edge of [false, true]) {
          const x = side * (edge ? 0.726 : 0.266),
            y = edge ? 0.248 : 0.58,
            angle = -side * (edge ? 0.63 : 0.23);
          ball(x, y, 0, 0.294, 0.405, 0.305, color, angle);
          ball(x, y + 0.02, 0.254, 0.182, 0.245, 0.108, 0xff85a9, angle, 1.64);
        }
      }
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = cos(b);
          return [
            0.594 * r * sin(a),
            -0.313 + sin(b) * 0.39 + 0.123 * cos(2 * a) * r * r,
            0.424 + 0.165 * r * cos(a),
          ];
        },
        0xff779d,
        -0.285,
        1.06,
        1.28
      );
      break;
    }
    case 'puff': {
      for (let i = 0; i < 12; i++) {
        const a = (pi * i) / 6;
        ball(0.782 * sin(a), 0.755 * cos(a), 0, 0.212, 0.256, 0.237, color, -a);
      }
      ball(0, 0, -0.07, 0.907, 0.9, 0.796, color);
      surface(
        (a, t) => {
          const b = pi * (t - 0.5),
            r = cos(b);
          return [
            0.673 * r * sin(a),
            -0.04 + 0.65 * sin(b),
            0.51 + 0.437 * r * cos(a),
          ];
        },
        0xffbe85,
        0,
        1.4,
        2,
        80,
        48
      );
      for (const side of [-1, 1]) {
        ball(
          side * 0.392,
          0.691,
          0.38,
          0.116,
          0.21,
          0.145,
          0xffda67,
          -side * 0.42
        );
        ball(side * 0.63, -0.37, 0.623, 0.2, 0.169, 0.16, color);
      }
      break;
    }
    case 'mysterybao':
    case 'sakura':
    case 'eclipse':
    case 'royal':
    case 'dumpling':
      if (toy.id === 'eclipse') {
        // Tapering crescent, like a setting for the central star.
        surface(
          (a, t) => {
            const b = (t - 0.5) * 4.19,
              r = 0.116 * sin(pi * t) ** 1.45;
            return [
              (0.294 + r * cos(a)) * sin(b),
              0.974 - (0.294 + r * cos(a)) * cos(b),
              0.4345 + r * sin(a),
            ];
          },
          0xffbf27,
          0,
          0,
          1.8,
          34,
          52
        );
        star(0, 1.009, 0.44, 0.163, 0xffeb69);
        for (const side of [-1, 1]) {
          for (let j = 0; j < 3; j++) {
            ball(
              side * (0.95 - 0.012 * j),
              0.237 - 0.133 * j,
              0.137,
              0.102,
              0.323 - 0.033 * j,
              0.107,
              j === 1 ? 0xc0c7ff : 0xfff6ff,
              side * (-0.528 - 0.39 * j),
              1.5
            );
          }
          star(0.677 * side, 0.09, 0.733, 0.103, 0xffdc61);
          star(0.563 * side, 0.24, 0.729, 0.052, 0xfff5c7);
          star(0.65 * side, -0.433, 0.779, 0.046, 0xfff6c1);
          ball(0.744 * side, -0.009, 0.716, 0.037, 0.037, 0.041, 0xfffaff);
        }
        star(0, 0.337, 0.706, 0.124, 0xffdd62);
      }
      if (toy.id === 'sakura') {
        for (const side of [-1, 1]) {
          surface((a, t) => {
            const r = 0.278 * (1 - t) ** 0.65;
            return [
              side * (0.5 + 0.186 * t) + r * sin(a),
              0.26 + 0.616 * t,
              0.009 + r * cos(a),
            ];
          }, 0xffe6ed);
          ball(
            0.581 * side,
            0.553,
            0.15,
            0.106,
            0.213,
            0.068,
            0xff8da2,
            -0.287 * side
          );
        }
        ball(0.694, 0.427, 0.501, 0.245, 0.1, 0.072, 0x55cfa0, 0.341);
        ball(0.242, 0.534, 0.495, 0.207, 0.105, 0.086, 0x98e487, -0.668);
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * pi) / 5;
          ball(
            0.463 + 0.138 * sin(a),
            0.49 + 0.138 * cos(a),
            0.609,
            0.1,
            0.152,
            0.068,
            0xff4d91,
            -a
          );
        }
        ball(0.463, 0.49, 0.69, 0.092, 0.092, 0.078, 0xffcf3e);
      }
      if (toy.id === 'royal') {
        surface(
          (a, t) => {
            const peak = pow(0.5 + 0.5 * cos(5 * a), 2.6);
            const r = 0.281 + 0.065 * t;
            return [r * sin(a), 0.665 + t * (0.183 + 0.207 * peak), r * cos(a)];
          },
          0xffab23,
          0,
          0,
          1.8,
          100,
          18
        );
        (
          group.children[0] as T.Mesh<T.BufferGeometry, T.ShaderMaterial>
        ).material.side = T.DoubleSide;
        ball(0, 0.71, 0, 0.315, 0.081, 0.315, 0xffde52, 0, 1.9);
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * pi) / 5;
          ball(
            0.346 * sin(a),
            1.056,
            0.346 * cos(a),
            0.058,
            0.058,
            0.058,
            0xffdf55,
            0,
            1.9
          );
          ball(
            0.305 * sin(a),
            0.79,
            0.305 * cos(a),
            0.066,
            0.082,
            0.066,
            i === 0 ? 0xff3878 : 0x29d9ff,
            0,
            2
          );
        }
        for (const side of [-1, 1]) {
          star(side * 0.726, 0.028, 0.661, 0.088, 0xfff3a8);
          ball(
            side * 0.723,
            -0.527,
            0.56,
            0.209,
            0.137,
            0.172,
            0xffbc2d,
            -side * 0.35
          );
        }
      }

      surface(
        (a, t) => {
          // A pleated bao with a tucked crown and flattened foot.
          const u = pi * (t - 0.5),
            s = sin(u),
            c = cos(u);
          const fold = pow(
            0.5 + 0.5 * cos(10 * a - 2.9 * s + 0.44 * sin(a * 3)),
            2.1
          );
          const pleat = T.MathUtils.smoothstep(s, 0.06, 0.95);
          const r =
            pow(c, 0.7) *
            (1 - 0.19 * s - 0.16 * Math.max(0, s) ** 2) *
            (1 - pleat * fold * 0.32);
          const y =
            0.76 * s -
            0.055 +
            0.19 * pow(Math.max(0, s), 9) -
            0.115 * pleat * fold * c -
            0.15 * pow(Math.max(0, s), 65);
          return [
            sin(a) * r,
            y,
            cos(a) * r,
            1 - pleat * fold * 0.97 - 0.8 * pow(Math.max(s, 0), 40),
          ];
        },
        studio?.sample === 'golden-bao'
          ? 0xffbd38
          : toy.id === 'dumpling'
            ? 0xfff3db
            : color,
        -0.073,
        1.81,
        0.68,
        196,
        96
      );
      break;
    case 'donut':
      for (const icing of [false, true]) {
        surface(
          (a, t) => {
            const b = icing
              ? -0.39 + 0.13 * sin(11 * a) + 0.09 * sin(6 * a) + t * 3.95
              : 2 * pi * t;
            const radius = icing ? 0.383 : 0.36;
            const r = 0.632 + radius * cos(b);
            return [
              r * sin(a),
              -r * cos(a),
              radius * sin(b),
              0.68 + 0.32 * cos(b),
            ];
          },
          icing ? color : 0xffb059,
          -0.61,
          1.04,
          1,
          112,
          48
        );
      }
      for (let k = 0; k < 29; k++) {
        const a = k * 2.4,
          r = 0.63 + 0.225 * sin(k * 16),
          x = sin(a) * r,
          y = cos(a) * r;
        if (y < -0.27) continue;
        ball(
          x,
          y,
          Math.sqrt(0.383 ** 2 - (r - 0.632) ** 2),
          0.028,
          0.078,
          0.028,
          [0xffeb52, 0x63eeff, 0xffffff, 0x9255ff][k % 4],
          a * 5
        );
      }
      break;
    case 'berry':
      surface(
        (a, t) => {
          const s = sin((t - 0.5) * pi),
            r = 0.84 * cos((t - 0.5) * pi) * (1 + 0.29 * s);
          return [r * sin(a), 0.89 * s - 0.065, r * cos(a)];
        },
        color,
        0.012,
        1.45,
        1.35,
        84,
        55
      );
      for (let i = 0; i < 7; i++) {
        const a = (2 * pi * i) / 7;
        ball(
          0.32 * sin(a),
          0.746,
          0.32 * cos(a),
          0.23,
          0.139,
          0.34,
          0x69bf35,
          sin(a) * -0.38
        );
      }
      ball(0.04, 0.91, 0, 0.08, 0.17, 0.09, 0x66b83f, -0.37);
      for (let j = 0; j < 6; j++) {
        const s = -0.8 + j * 0.28,
          r = 0.84 * Math.sqrt(1 - s * s) * (1 + 0.29 * s);
        for (let i = -5; i <= 5; i++) {
          const a = (i + (j % 2) * 0.5) * 0.33;
          const x = r * sin(a),
            y = 0.89 * s - 0.065;
          if (abs(x) < 0.59 && abs(y) < 0.31) continue;
          ball(x, y, r * cos(a), 0.028, 0.051, 0.027, 0xffde83, x * 0.32);
        }
      }
      break;
    default: {
      const bunny = toy.id === 'bunny',
        frog = toy.id === 'frog',
        peach = toy.id === 'peach';
      const mid = bunny ? -0.24 : -0.09;
      const h = bunny ? 0.663 : 0.774;
      surface(
        (a, t) => {
          const s = sin((t - 0.5) * pi),
            r =
              (bunny ? 0.86 : 0.978) *
              pow(cos((t - 0.5) * pi), 0.86) *
              (1 + (peach ? 0.15 : -0.1) * s);
          const seam = peach
            ? pow(abs(cos(a)), 41) * T.MathUtils.smoothstep(s, -0.1, 0.98)
            : 0;
          return [
            r * sin(a),
            mid + h * s - 0.16 * seam,
            r * cos(a) * 0.92 - 0.09 * seam,
            1 - 0.85 * seam,
          ];
        },
        color,
        mid,
        bunny ? 1.53 : 1.76,
        1,
        112,
        66
      );
      for (const side of [-1, 1]) {
        if (bunny) {
          ball(side * 0.35, 0.51, 0, 0.228, 0.584, 0.214, color, -side * 0.23);
          ball(
            side * 0.362,
            0.664,
            0.153,
            0.126,
            0.348,
            0.063,
            0xff99ad,
            -side * 0.23
          );
        } else if (frog) {
          ball(side * 0.507, 0.514, 0.115, 0.346, 0.35, 0.34, color);
          ball(side * 0.507, 0.545, 0.402, 0.223, 0.218, 0.1, 0xfffbe5);
          ball(
            side * 0.507,
            0.54,
            0.498,
            0.113,
            0.125,
            0.059,
            0x321a20,
            0,
            0.25
          );
          ball(
            side * 0.507 - 0.029,
            0.589,
            0.553,
            0.034,
            0.034,
            0.01,
            0xffffff
          );
          ball(
            side * 0.613,
            0.025,
            0.668,
            0.136,
            0.072,
            0.05,
            0xff96ad,
            side * -0.19
          );
        } else if (toy.id === 'cat' || toy.id === 'crystal') {
          surface((a, t) => {
            const r = 0.39 * pow(1 - t, 0.62);
            return [
              side * (0.55 + t * 0.2) + r * sin(a),
              0.27 + t * 0.64,
              0.05 + r * cos(a),
            ];
          }, color);
          ball(
            side * 0.69,
            0.57,
            0.216,
            0.126,
            0.205,
            0.069,
            0xffa4c2,
            -side * 0.34
          );
        } else if (peach) {
          ball(
            0.24 * side,
            0.718,
            0,
            0.37,
            0.146,
            0.211,
            side === 1 ? 0x83cc48 : 0x60b441,
            side * 0.43
          );
        } else {
          ball(
            side * 0.92,
            -0.263,
            0.044,
            0.217,
            0.36,
            0.29,
            color,
            side * -0.5
          );
          ball(
            side * 0.095,
            0.694,
            0,
            0.115,
            0.234,
            0.104,
            color,
            side * -0.56
          );
        }
      }
    }
  }
  return result();
  function result() {
    return {
      group,
      uniforms,
      maps,
      dispose() {
        for (const m of maps) m.dispose();
        for (const mesh of group.children as T.Mesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >[]) {
          mesh.geometry.dispose();
          mesh.material.dispose();
        }
      },
    };
  }
}
