import { fit, getGL, program, texture } from "./gl";

/**
 * The Main Pool, ray traced. Everything above the waterline is the resort's own photograph standing at the far
 * edge of the pool. Everything below it is computed: waves that reflect that photograph, and a tiled floor seen
 * through refraction, with caustics. The lens can sit above, across or under the surface.
 */
const FRAG = `
precision highp float;
uniform sampler2D uPhoto;
uniform vec2 uRes;
uniform vec2 uLook;
uniform float uTime, uH, uFocus, uPA;
uniform vec3 uDrops[8];

const float F = 1.1, D = 16., DEPTH = 1.5, HY = -.13, LENS = .5;
const vec3 SUN = vec3(-.28, .62, -.73);

float photoH;

float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

vec3 backdrop(vec3 ro, vec3 rd){
  float t = (-D - ro.z) / min(rd.z, -.02);
  vec3 P = ro + rd*t;
  float u = P.x/(photoH*uPA) + uFocus;
  u = 1. - abs(1. - mod(u, 2.));
  return texture2D(uPhoto, vec2(u, clamp(P.y/photoH, .002, .995))).rgb;
}

vec3 waterNormal(vec2 p, float dist){
  vec2 g = vec2(0.);
  vec2 q = p + .35*vec2(noise(p*.7 + uTime*.12), noise(p*.7 - uTime*.1 + 9.));
  float a = .042, f = 1.5;
  vec2 d = vec2(.8, .6);
  for(int i = 0; i < 6; i++){
    // Waves too small to resolve at this distance fade out instead of turning into sparkle.
    g += d * a * cos(dot(d, q)*f + uTime*(.7 + float(i)*.32)) * exp(-f*dist*dist*.0011);
    d = mat2(.28, .96, -.96, .28) * d;
    a *= .86; f *= 1.62;
  }
  g *= 1. / (1. + dist*dist*.016);
  for(int i = 0; i < 8; i++){
    float age = uTime - uDrops[i].z;
    if(age >= 0. && age < 4.){
      vec2 v = p - uDrops[i].xy;
      float r = length(v) + 1e-3, x = r - age*1.15;
      g += v/r * cos(x*15.) * exp(-x*x*14.) * exp(-age*1.1) * .3 * smoothstep(0., .15, age);
    }
  }
  return normalize(vec3(-g.x, 1., -g.y));
}

float caustic(vec2 uv){
  vec2 p = mod(uv*6.28318, 6.28318) - 250., i = p;
  float c = 1.;
  for(int n = 0; n < 4; n++){
    float t = uTime*.55*(1. - 3.5/float(n+1));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1./length(vec2(p.x/(sin(i.x+t)/.005), p.y/(cos(i.y+t)/.005)));
  }
  c = 1.17 - pow(c/4., 1.4);
  return min(pow(abs(c), 8.), 1.6);
}

vec3 floorColor(vec2 q, float dist){
  vec2 t = q/.16, c = floor(t), f = abs(fract(t) - .5);
  float near = exp(-dist*.22);
  float grout = smoothstep(.455, .49, max(f.x, f.y)) * near;
  vec3 col = mix(vec3(.40,.84,.86), vec3(.52,.93,.93), mix(.5, hash(c), near));
  col *= .86 + .22*noise(q*.5 + 3.);
  col = mix(col, vec3(.80,.95,.94), grout*.55);
  return col * (.80 + .62*caustic(q*.2));
}

vec3 tonal(float y){ return mix(vec3(.01,.30,.40), vec3(.10,.66,.74), smoothstep(-.55, .5, y)); }

vec3 above(vec3 ro, vec3 rd){
  if(rd.y >= 0.) return backdrop(ro, rd);
  float t = -ro.y/rd.y;
  vec3 P = ro + rd*t;
  if(P.z < -D) return backdrop(ro, rd);
  vec3 n = waterNormal(P.xz, t);
  float fr = .02 + .98*pow(1. - max(dot(-rd, n), 0.), 5.);
  vec3 r = reflect(rd, n); r.y = abs(r.y) + .004;
  vec3 refl = backdrop(P, r);
  vec3 b = refract(rd, n, .75);
  float s = DEPTH/max(-b.y, .05);
  vec3 fl = floorColor(P.xz + b.xz*s, t);
  vec3 refr = fl * exp(-s*vec3(.26,.02,.01))*1.08;
  refr = mix(refr, vec3(.02,.62,.74), 1. - exp(-s*.13 - t*.035));
  float spec = pow(max(dot(r, normalize(SUN)), 0.), 420.);
  return mix(refr, refl, clamp(fr*.82, 0., .72)) + vec3(1.,.95,.82)*spec*1.2;
}

vec3 below(vec3 ro, vec3 rd, vec2 p){
  rd = normalize(vec3(rd.xy/1.2, rd.z));
  vec3 fog = tonal(p.y), col = fog;
  float wall = (D + ro.z)/max(-rd.z, .02), t = wall;
  if(rd.y < 0.){
    float tf = (-DEPTH - ro.y)/rd.y;
    if(tf < wall){ t = tf; vec3 Q = ro + rd*t; col = floorColor(Q.xz, t); }
  } else {
    float ts = -ro.y/max(rd.y, 1e-3);
    if(ts < wall){
      t = ts;
      vec3 P = ro + rd*t, n = waterNormal(P.xz, t);
      vec3 o = refract(rd, -n, 1.33);
      if(dot(o,o) < .01){
        vec3 r = reflect(rd, -n); r.y = -abs(r.y) - .02;
        col = floorColor(P.xz + r.xz*DEPTH/-r.y, t)*.85;
      } else col = backdrop(P, o)*1.05;
      col += .25*caustic(P.xz*.16);
    }
  }
  // Haze closes in before the far wall, so the surface and the floor dissolve into each other without an edge.
  col = mix(fog, col*vec3(.62,.98,1.), exp(-t*.085) * (1. - smoothstep(.3, .95, t/wall)) * smoothstep(0., .17, abs(rd.y)));
  float k = p.x + p.y*.35;
  float ray = noise(vec2(k*7. + uTime*.12, uTime*.1)) * noise(vec2(k*17. - uTime*.17, 4.));
  return col + vec3(.45,.85,.80)*ray*smoothstep(-.6, .6, p.y)*.30;
}

void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes)/uRes.y;
  float asp = uRes.x/uRes.y, wl = HY - .9/D*F;
  photoH = max((.5 - wl)*D/F, asp*D/F/uPA) * 1.07;
  vec3 rd = normalize(vec3(p.x + uLook.x, p.y - HY + uLook.y, -F));
  vec3 ro = vec3(0., uH + p.y*LENS, 0.);
  float s = ro.y - .011*sin(p.x*4. + uTime*1.1) - .005*sin(p.x*11. - uTime*1.7) - .0025*sin(p.x*27. + uTime*2.3);
  vec3 col;
  if(s > 0.) col = above(vec3(0., max(ro.y, .02), 0.), rd);
  else col = below(vec3(0., min(ro.y, -.02), 0.), rd, p);
  // The film of water climbing the lens: a soft dark edge with a hairline of sky caught in it.
  col = mix(col, vec3(.02,.22,.27), smoothstep(.016, 0., abs(s + .004))*.5);
  col += vec3(.55,.70,.72)*smoothstep(.0028, 0., abs(s - .005))*(.22 + .25*noise(vec2(p.x*9. + uTime*.4, 1.)));
  gl_FragColor = vec4(col, 1.);
}`;

export type Water = { setLevel(v: number): void; rise(): void; dispose(): void };

const UP = 0.9, DOWN = -0.62;

export async function createWater(canvas: HTMLCanvasElement, src: string, onFirst: () => void): Promise<Water | null> {
  const gl = getGL(canvas);
  const prog = gl && await program(gl, FRAG);
  if (!gl || !prog) return null;
  const photo = await texture(gl, src);
  if (gl.isContextLost()) return null;
  prog.use();
  gl.uniform1f(prog.u("uPA"), photo.aspect);

  const coarse = matchMedia("(pointer: coarse)").matches;
  let scale = Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5);
  const t0 = performance.now();
  const drops = new Float32Array(24).fill(-100);
  let drop = 0, lastDrop = 0, level = UP, height = DOWN, riseAt = -1, held = true;
  const look = [0, 0], lookTo = [0, 0];
  let raf = 0, visible = true, first = true, prev = t0, slow = 0, frames = 0;

  const frame = (now: number) => {
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(now - prev, 100);
    prev = now;
    // Drop the resolution on machines that cannot hold the frame rate.
    if (++frames > 20) {
      slow = slow * 0.95 + (dt > 24 ? 0.05 : 0);
      if (slow > 0.6 && scale > 0.6) { scale *= 0.78; slow = 0; }
    }
    if (fit(canvas, scale) || first) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(prog.u("uRes"), canvas.width, canvas.height);
      gl.uniform1f(prog.u("uFocus"), canvas.width / canvas.height > 1.7 ? 0.5 : 0.3);
    }
    if (held) height = DOWN;
    else if (riseAt >= 0) {
      const k = Math.min((now - riseAt) / 2400, 1);
      height = DOWN + (level - DOWN) * (1 - Math.pow(1 - k, 3));
      if (k === 1) riseAt = -1;
    } else height += (level - height) * (1 - Math.exp(-dt / 110));
    look[0] += (lookTo[0] - look[0]) * (1 - Math.exp(-dt / 350));
    look[1] += (lookTo[1] - look[1]) * (1 - Math.exp(-dt / 350));
    gl.uniform1f(prog.u("uTime"), (now - t0) / 1000);
    gl.uniform1f(prog.u("uH"), height);
    gl.uniform2f(prog.u("uLook"), look[0], look[1]);
    gl.uniform3fv(prog.u("uDrops"), drops);
    prog.draw();
    if (first) { first = false; onFirst(); }
  };
  const wake = () => {
    if (!raf && visible && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); }
  };

  // Touching the water drops a ring into it, at the spot on the surface the pointer is over.
  const touch = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    const x = (e.clientX - b.left - b.width / 2) / b.height, y = 0.5 - (e.clientY - b.top) / b.height;
    if (e.pointerType === "mouse") { lookTo[0] = x * 0.035; lookTo[1] = y * 0.025; }
    const now = performance.now(), dy = y + 0.13;
    if (dy > -0.03 || (e.type === "pointermove" && now - lastDrop < 130)) return;
    const k = (height + y * 0.5) / -dy;
    if (k <= 0) return;
    drops.set([x * k, -1.1 * k, (now - t0) / 1000], (drop++ % 8) * 3);
    lastDrop = now;
  };
  canvas.addEventListener("pointermove", touch, { passive: true });
  canvas.addEventListener("pointerdown", touch, { passive: true });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  io.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  wake();

  return {
    setLevel: (v) => { level = UP + (DOWN - UP) * v; },
    rise: () => { held = false; riseAt = performance.now(); },
    dispose: () => {
      cancelAnimationFrame(raf);
      visible = false;
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointermove", touch);
      canvas.removeEventListener("pointerdown", touch);
      gl.deleteTexture(photo.tex);
      prog.dispose();
    },
  };
}
