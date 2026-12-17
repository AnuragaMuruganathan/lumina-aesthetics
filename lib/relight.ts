const IMG_ASPECT = 2000 / 1328;

const vert = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

/* Relights the original portrait from an estimated depth map:
   surface normals + a short shadow march toward a movable lamp. */
const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPhoto, uDepth;
uniform vec2 uScale, uOffset, uLight, uTilt;
uniform float uPower, uAspect;

vec2 img(vec2 p){ return vec2(p.x, 1.0 - p.y); }
float dep(vec2 p){ return texture2D(uDepth, img(p)).b; }

void main(){
  vec2 uv = vUv * uScale + uOffset;
  float d0 = dep(uv);
  vec2 q = uv + uTilt * (d0 - 0.35);
  q = uv + uTilt * (dep(q) - 0.35);
  float d = dep(q);
  vec3 photo = texture2D(uPhoto, img(q)).rgb;

  vec2 slope = texture2D(uDepth, img(q)).rg * 2.0 - 1.0;
  vec3 n = normalize(vec3(-slope, 1.0));

  vec3 p = vec3(q.x * uAspect, q.y, d * 0.42);
  vec3 l = vec3(uLight.x * uAspect, uLight.y, 0.74);
  vec3 toL = l - p;
  float dist = length(toL);
  toL /= dist;

  float body = smoothstep(0.16, 0.42, d);
  float occ = 0.0;
  for (int i = 1; i <= 10; i++) {
    vec3 s = p + toL * (float(i) * 0.032);
    float h = dep(vec2(s.x / uAspect, s.y)) * 0.42;
    occ += smoothstep(0.02, 0.10, h - s.z);
  }
  float shadow = 1.0 - min(occ * 0.09, 0.38);

  float diff = max(dot(n, toL), 0.0) * shadow / (1.0 + dist * dist * 1.5);
  vec3 hv = normalize(toL + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, hv), 0.0), 34.0) * 0.16 * shadow / (1.0 + dist * dist * 3.0);

  vec3 warm = vec3(1.0, 0.925, 0.83);
  vec3 lit = photo * (vec3(0.60, 0.59, 0.60) + warm * diff * 0.98) + warm * spec * body;
  vec3 wall = photo * (0.965 + 0.06 / (1.0 + dist * dist));
  vec3 relit = mix(wall, lit, body);
  gl_FragColor = vec4(mix(photo, relit, uPower), 1.0);
}
`;

export type Relight = {
  size(w: number, h: number, dpr: number): void;
  /* Lamp position in the frame, 0 to 1 from the bottom left, plus a small parallax tilt. */
  aim(x: number, y: number, tx: number, ty: number): void;
  run(on: boolean): void;
  dispose(): void;
};

const bitmap = async (src: string) =>
  createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });

/* Draws on a page canvas or, inside a worker, an offscreen one. Frames are only drawn while something moves. */
export async function createRelight(canvas: HTMLCanvasElement | OffscreenCanvas, photoUrl: string, depthUrl: string, reduce: boolean): Promise<Relight | null> {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null;
  if (!gl) return null;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  const pics = await Promise.all([bitmap(photoUrl), bitmap(depthUrl)]);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(prog, n);
  pics.forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(at(i ? 'uDepth' : 'uPhoto'), i);
    im.close();
  });
  gl.uniform1f(at('uAspect'), IMG_ASPECT);
  const loc = { light: at('uLight'), tilt: at('uTilt'), power: at('uPower'), scale: at('uScale'), offset: at('uOffset') };

  const now = { x: 0.1, y: 0.9, tx: 0, ty: 0, p: 0 };
  const target = { x: 0.34, y: 0.82, tx: 0, ty: 0, p: 1 };
  const crop = { sx: 1, sy: 1, ox: 0, oy: 0 };
  let raf = 0;
  let on = true;

  const draw = () => {
    gl.uniform2f(loc.light, now.x, now.y);
    gl.uniform2f(loc.tilt, now.tx, now.ty);
    gl.uniform1f(loc.power, now.p);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = () => {
    raf = 0;
    const k = reduce ? 1 : 0.055;
    now.x += (target.x - now.x) * k;
    now.y += (target.y - now.y) * k;
    now.tx += (target.tx - now.tx) * k;
    now.ty += (target.ty - now.ty) * k;
    now.p += (target.p - now.p) * k;
    draw();
    const moving =
      Math.abs(target.x - now.x) + Math.abs(target.y - now.y) + Math.abs(target.p - now.p) > 0.004 ||
      Math.abs(target.tx - now.tx) + Math.abs(target.ty - now.ty) > 0.0002;
    if (moving && on) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && on) raf = requestAnimationFrame(tick);
  };

  return {
    // Same framing as `object-fit: cover; object-position: 50% 12%`.
    size(w, h, dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const a = w / h;
      const s = a > IMG_ASPECT ? IMG_ASPECT / a : a / IMG_ASPECT;
      Object.assign(crop, a > IMG_ASPECT ? { sx: 1, sy: s, ox: 0, oy: (1 - s) * 0.88 } : { sx: s, sy: 1, ox: (1 - s) * 0.5, oy: 0 });
      gl.uniform2f(loc.scale, crop.sx, crop.sy);
      gl.uniform2f(loc.offset, crop.ox, crop.oy);
      draw();
      wake();
    },
    aim(x, y, tx, ty) {
      Object.assign(target, { x: crop.ox + x * crop.sx, y: crop.oy + y * crop.sy, tx, ty });
      wake();
    },
    run(v) {
      on = v;
      wake();
    },
    dispose() {
      cancelAnimationFrame(raf);
      on = false;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
