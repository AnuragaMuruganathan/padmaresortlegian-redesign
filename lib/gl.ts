/** The few WebGL calls this site needs, so it does not have to ship a 3D library. */
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

/** Null when the browser could only offer software rendering: those visitors keep the photographs instead of a stutter. */
export function getGL(canvas: HTMLCanvasElement) {
  return canvas.getContext("webgl", {
    antialias: false, alpha: false, depth: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true,
  });
}

export async function program(gl: WebGLRenderingContext, frag: string) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = make(gl.VERTEX_SHADER, VERT);
  const fs = make(gl.FRAGMENT_SHADER, frag);
  const p = gl.createProgram()!;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  // Asking for the link status too early would block the page until the driver is done, so wait for its signal.
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  gl.linkProgram(p);
  while (ext && !gl.isContextLost() && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) {
    await new Promise((r) => setTimeout(r, 16));
  }
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error("shader", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p));
    return null;
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(p),
    u: (n: string) => {
      if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n));
      return cache.get(n)!;
    },
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    dispose: () => { gl.deleteProgram(p); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteBuffer(buf); },
  };
}

/** Decoded and flipped away from the main thread, so handing it to the GPU is only a copy. */
async function picture(src: string) {
  try {
    const blob = await (await fetch(src)).blob();
    return await createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none" });
  } catch {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }
}

export async function texture(gl: WebGLRenderingContext, src: string) {
  const img = await picture(src);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, img instanceof HTMLImageElement);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const aspect = img.width / img.height;
  if (img instanceof ImageBitmap) img.close();
  return { tex, aspect };
}

/** Matches the drawing buffer to the element. Returns true when it changed. */
export function fit(canvas: HTMLCanvasElement, scale: number) {
  const w = Math.max(1, Math.round(canvas.clientWidth * scale));
  const h = Math.max(1, Math.round(canvas.clientHeight * scale));
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
}
