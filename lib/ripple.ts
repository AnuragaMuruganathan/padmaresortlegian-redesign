import { fit, getGL, program, texture } from "./gl";

/** One pool photograph becomes the next as a ring of water spreads across it. Draws only while something changes. */
const FRAG = `
precision highp float;
uniform sampler2D uA, uB;
uniform vec2 uRes, uAsp;
uniform float uP;
vec2 cover(vec2 uv, float img){
  float r = uRes.x/uRes.y;
  vec2 s = r > img ? vec2(1., img/r) : vec2(r/img, 1.);
  return (uv - .5)*s + .5;
}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes;
  float asp = uRes.x/uRes.y;
  vec2 v = (uv - vec2(.5,.36))*vec2(asp, 1.6);
  float r = length(v) + 1e-4, reach = length(vec2(asp*.5, 1.1)) + .35;
  float x = r - uP*reach, life = sin(min(uP, 1.)*3.14159);
  float w = sin(x*34.)*exp(-x*x*26.) * life;
  vec2 off = v/r * w * .045;
  float m = smoothstep(.05, -.05, x + .02*sin(v.x*18.) * life);
  vec3 a = texture2D(uA, cover(uv + off, uAsp.x)).rgb;
  vec3 b = texture2D(uB, cover(uv + off, uAsp.y)).rgb;
  vec3 c = mix(a, b, uP >= 1. ? 1. : uP <= 0. ? 0. : m);
  gl_FragColor = vec4(c + max(w, 0.)*vec3(.16,.22,.22), 1.);
}`;

export type Ripple = { show(i: number): void; dispose(): void };

export async function createRipple(canvas: HTMLCanvasElement, srcs: string[]): Promise<Ripple | null> {
  const gl = getGL(canvas);
  const prog = gl && await program(gl, FRAG);
  if (!gl || !prog) return null;
  // One upload per pause, so loading five photographs never blocks the scroll.
  const tex: Awaited<ReturnType<typeof texture>>[] = [];
  for (const s of srcs) {
    tex.push(await texture(gl, s));
    await new Promise((r) => setTimeout(r, 60));
  }
  if (gl.isContextLost()) return null;
  prog.use();
  gl.uniform1i(prog.u("uA"), 0);
  gl.uniform1i(prog.u("uB"), 1);
  const scale = Math.min(devicePixelRatio || 1, 1.75);
  let a = 0, b = 0, next = 0, start = 0, raf = 0;

  const draw = (p: number) => {
    fit(canvas, scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(prog.u("uRes"), canvas.width, canvas.height);
    gl.uniform2f(prog.u("uAsp"), tex[a].aspect, tex[b].aspect);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex[a].tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex[b].tex);
    gl.uniform1f(prog.u("uP"), p);
    prog.draw();
  };
  const step = (now: number) => {
    // A newer choice hurries the ring that is already travelling.
    const k = Math.min(Math.max(now - start, 0) / (next === b ? 1300 : 520), 1);
    draw(k < 1 ? 1 - Math.pow(1 - k, 2) : 1);
    if (k < 1) { raf = requestAnimationFrame(step); return; }
    a = b;
    raf = 0;
    if (next !== b) go();
  };
  const go = () => { b = next; start = performance.now(); raf = requestAnimationFrame(step); };
  const ro = new ResizeObserver(() => { if (!raf) { b = a; draw(0); } });
  ro.observe(canvas);
  return {
    show: (i) => { next = i; if (!raf && next !== a) go(); },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      tex.forEach((t) => gl.deleteTexture(t.tex));
      prog.dispose();
    },
  };
}
