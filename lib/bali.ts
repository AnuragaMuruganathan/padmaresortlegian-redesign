import bali from "./bali.json";
import { fit, getGL, program } from "./gl";

/**
 * Bali as it is: satellite photographs laid over measured elevation, seen from a camera that can fly.
 * Kilometres from the resort: x east, y up, z south. Draws only when the view changes.
 */
const FRAG = `
precision highp float;
uniform sampler2D uAll, uNear, uH;
uniform vec2 uRes, uShift;
uniform float uText;
uniform vec3 uEye, uR, uU, uF;
uniform vec4 uA, uN;
const vec3 NIGHT = vec3(.0392, .149, .2);
const float TOP = 3.2*EX;
float hgt(vec2 p){
  vec2 q = (p - uA.xy)*uA.zw, e = step(0., q)*step(q, vec2(1.));
  float v = texture2D(uH, q).r;
  return v*v*TOP*e.x*e.y;
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes)/uRes.y - uShift;
  vec3 rd = normalize(uF*FOC + uR*p.x + uU*p.y);
  float up = max(rd.y, 0.);
  vec3 haze = NIGHT + vec3(.15,.11,.085)*exp(-up*9.);
  float t = max((TOP - uEye.y)/min(rd.y, -1e-4), 0.), end = rd.y < -.004 ? -uEye.y/rd.y : 190.;
  if(rd.y > 0. && uEye.y > TOP) end = t = 0.;
  end = min(end, 190.);
  float dt = (end - t)/72., a = t, hit = 0.;
  for(int i = 0; i < 72; i++){
    float n = t + dt*(float(i) + 1.);
    vec3 P = uEye + rd*n;
    if(P.y < hgt(P.xz)){ hit = 1.; a = n - dt; break; }
  }
  float b = a + dt;
  for(int i = 0; i < 6; i++){
    float m = .5*(a + b);
    vec3 P = uEye + rd*m;
    if(P.y < hgt(P.xz)) b = m; else a = m;
  }
  float T = hit > .5 ? b : end;
  vec2 g = (uEye + rd*T).xz, q = (g - uA.xy)*uA.zw, n = (g - uN.xy)*uN.zw;
  vec3 far = texture2D(uAll, q).rgb, close = texture2D(uNear, n).rgb;
  vec2 ie = smoothstep(0., .015, q)*smoothstep(0., .015, 1. - q), ne = smoothstep(0., .07, n)*smoothstep(0., .07, 1. - n);
  vec3 c = mix(NIGHT, mix(far, close, ne.x*ne.y), ie.x*ie.y);
  c = NIGHT + (c - NIGHT)*1.06;
  c = mix(haze, c, exp(-max(T - 12., 0.)*.0085));
  c = hit < .5 && rd.y > -.004 ? haze : c;
  // Sea mist under the column of text, so it always has an even, dark ground.
  float m = uText > 0. ? smoothstep(uText*.62, uText*1.3, gl_FragCoord.x/uRes.x) : 1.;
  gl_FragColor = vec4(mix(mix(NIGHT, c, .12), c, m), 1.);
}`;

const EX = 1.7, FOC = 1.9;
export type Cam = { x: number; z: number; d: number; yaw: number; pitch: number };
export type Pt = readonly number[];
export const PLACES = bali.places as { name: string; road: number[][] }[];

function frame(c: Cam) {
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), sy = Math.sin(c.yaw), cy = Math.cos(c.yaw);
  return { eye: [c.x + c.d * sy * cp, c.d * sp, c.z + c.d * cy * cp], f: [-sy * cp, -sp, -cy * cp], r: [cy, 0, -sy], u: [-sy * sp, cp, -cy * sp] };
}

async function load(gl: WebGLRenderingContext, unit: number, src: string) {
  const bmp = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp);
  bmp.close();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (unit === 2) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return; }
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const af = gl.getExtension("EXT_texture_filter_anisotropic");
  if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}

export async function createBali(canvas: HTMLCanvasElement, size: 1024 | 2048) {
  const gl = getGL(canvas);
  const prog = gl && await program(gl, FRAG.replace(/\bEX\b/g, EX.toFixed(2)).replace(/\bFOC\b/g, FOC.toFixed(2)));
  if (!gl || !prog) return null;
  await Promise.all([load(gl, 0, `/img/bali-all-${size}.webp`), load(gl, 1, `/img/bali-near-${size}.webp`), load(gl, 2, "/img/bali-height.png")]);
  if (gl.isContextLost()) return null;
  prog.use();
  ["uAll", "uNear", "uH"].forEach((n, i) => gl.uniform1i(prog.u(n), i));
  const box = (n: string, [w, t, e, b]: number[]) => gl.uniform4f(prog.u(n), w, t, 1 / (e - w), 1 / (b - t));
  box("uA", bali.box.all);
  box("uN", bali.box.near);
  return {
    /** text: how much of the left side belongs to the text, 0 to 1. The view is centred in the rest. Returns the projection onto CSS pixels. */
    draw(cam: Cam, text: number, scale: number) {
      const W = canvas.clientWidth, H = canvas.clientHeight, { eye, f, r, u } = frame(cam), sx = ((text / 2) * W) / H;
      fit(canvas, scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(prog.u("uRes"), canvas.width, canvas.height);
      gl.uniform2f(prog.u("uShift"), sx, 0);
      gl.uniform1f(prog.u("uText"), text);
      gl.uniform3fv(prog.u("uEye"), eye);
      gl.uniform3fv(prog.u("uR"), r);
      gl.uniform3fv(prog.u("uU"), u);
      gl.uniform3fv(prog.u("uF"), f);
      prog.draw();
      return (p: Pt) => {
        const v = [p[0] - eye[0], p[1] * EX + 0.02 - eye[1], p[2] - eye[2]];
        const dot = (a: number[]) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
        const k = (FOC * H) / Math.max(dot(f), 0.1);
        return [W / 2 + sx * H + dot(r) * k, H / 2 - dot(u) * k] as const;
      };
    },
    dispose() { prog.dispose(); },
  };
}
export type Bali = NonNullable<Awaited<ReturnType<typeof createBali>>>;
