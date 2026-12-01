import { COLS, ROWS } from "../constants.js";
import { LOOKS } from "../looks.js";

const VS = `attribute vec2 aPos; attribute vec2 aUv;
uniform vec2 uRes; uniform vec2 uOffset; varying vec2 vUv;
void main(){ vec2 p = (aPos + uOffset) / uRes * 2.0 - 1.0; gl_Position = vec4(p.x, -p.y, 0.0, 1.0); vUv = aUv; }`;
// Recoloring: strongly saturated warm pixels (the koi's patches) are swapped for uPatch,
// keeping their light and shade; everything else (white body, fins) is multiplied by uTint.
const FS = `precision mediump float;
uniform sampler2D uTex; uniform float uShadow; uniform vec4 uColor; varying vec2 vUv;
uniform vec3 uPatch; uniform float uPatchMix; uniform vec3 uTint;
void main(){
  float bias = uShadow > 0.5 ? 0.0 : -0.4; // a slightly sharper mip level for the fish
  vec4 t = texture2D(uTex, vUv, bias);
if (uShadow > 0.5) { float a = t.a * uColor.a; gl_FragColor = vec4(uColor.rgb * a, a); return; }
if (t.a < 0.001) { gl_FragColor = t; return; }
vec3 c = t.rgb / t.a;
float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
float patchMask = smoothstep(0.22, 0.5, sat) * step(c.b, c.g) * step(c.g, c.r + 0.02);
vec3 recolor = uPatch * clamp(mx / 0.92, 0.45, 1.15);
c = mix(c, recolor, patchMask * uPatchMix);
c *= mix(uTint, vec3(1.0), patchMask * uPatchMix);
gl_FragColor = vec4(clamp(c, 0.0, 1.0) * t.a, t.a); }`;

export function createGL(canvas, sprites) {
  const opts = { alpha: true, premultipliedAlpha: true, antialias: false };
  const gl = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const L = {
    aPos: gl.getAttribLocation(prog, "aPos"), aUv: gl.getAttribLocation(prog, "aUv"),
    uRes: gl.getUniformLocation(prog, "uRes"), uOffset: gl.getUniformLocation(prog, "uOffset"),
    uShadow: gl.getUniformLocation(prog, "uShadow"), uColor: gl.getUniformLocation(prog, "uColor"),
    uTex: gl.getUniformLocation(prog, "uTex"),
    uPatch: gl.getUniformLocation(prog, "uPatch"), uPatchMix: gl.getUniformLocation(prog, "uPatchMix"),
    uTint: gl.getUniformLocation(prog, "uTint"),
  };
  const uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2), idx = [];
  for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
    const i = (r * (COLS + 1) + c) * 2; uv[i] = c / COLS; uv[i + 1] = r / ROWS;
  }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const a = r * (COLS + 1) + c, b = a + 1, d = a + COLS + 1, e = d + 1;
    idx.push(a, b, e, a, e, d);
  }
  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(L.aUv); gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 2, gl.FLOAT, false, 0, 0);
  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const upload = (image) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const textures = [], shadows = [];
  for (const s of sprites) { // one pair for each picture, however many koi share it
    textures[s.index] ??= upload(s.canvas);
    shadows[s.index] ??= upload(s.shadow); // already blurred
  }
  if (gl.getError() !== gl.NO_ERROR) return null;

  return {
    begin(W, H) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(L.uRes, W, H);
    },
    draw(f, ox, oy, shadow) {
      gl.bindTexture(gl.TEXTURE_2D, (shadow ? shadows : textures)[f.sprite.index]);
      gl.uniform1i(L.uTex, 0);
      gl.uniform2f(L.uOffset, ox, oy);
      gl.uniform1f(L.uShadow, shadow ? 1 : 0);
      gl.uniform4f(L.uColor, 0, 10 / 255, 12 / 255, 0.5);
      const look = f.look || LOOKS[0];
      gl.uniform3fv(L.uPatch, look.patch || [0, 0, 0]);
      gl.uniform1f(L.uPatchMix, look.patch ? 1 : 0);
      gl.uniform3fv(L.uTint, look.tint);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, f.mesh, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(L.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
    },
  };
}
