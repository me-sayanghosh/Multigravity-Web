import { useEffect, useRef, useState } from 'react';
import styles from './IridescentSilk.module.css';

const PIXEL_BUDGET = 2.4e6;
const FIELD_COLUMNS = 96;
const MAX_SWIRLS = 6;
const SWIRL_LIFE = 3.2;

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Round 4: Porcelain-sky satin base with optical MultiGravity prism dispersion on ridges/wakes, full-bleed top, crease-free loop
const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uPointer;
uniform sampler2D uField;
uniform vec4 uSwirls[6];
uniform vec3 uColors[5];
uniform float uSeed;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 rgbToOklab(vec3 c) {
  vec3 lin = srgbToLinear(c);
  float l = pow(max(0.4122214708 * lin.r + 0.5363325363 * lin.g + 0.0514459929 * lin.b, 0.0), 1.0 / 3.0);
  float m = pow(max(0.2119034982 * lin.r + 0.6806995451 * lin.g + 0.1073969566 * lin.b, 0.0), 1.0 / 3.0);
  float s = pow(max(0.0883024619 * lin.r + 0.2817188376 * lin.g + 0.6299787005 * lin.b, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  );
}

vec3 oklabToRgb(vec3 lab) {
  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  float l = l_ * l_ * l_;
  float m = m_ * m_ * m_;
  float s = s_ * s_ * s_;
  vec3 lin = vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
  return clamp(linearToSrgb(lin), 0.0, 1.0);
}

vec3 mixOklab(vec3 a, vec3 b, float t) {
  vec3 la = rgbToOklab(a);
  vec3 lb = rgbToOklab(b);
  vec3 mixed = mix(la, lb, t);
  float ca = length(la.yz);
  float cb = length(lb.yz);
  float tc = mix(ca, cb, t);
  float cc = length(mixed.yz);
  if (cc > 1e-4) mixed.yz *= tc / cc;
  return oklabToRgb(mixed);
}

// Weighted optical MultiGravity spectrum: glacial Sky, Cobalt-Indigo, soft Seafoam, and sheer Orchid-Pearl
vec3 samplePalette(float t) {
  vec3 seafoam = mixOklab(uColors[0], uColors[2], 0.34);
  vec3 orchid = mixOklab(uColors[1], uColors[4], 0.42);
  vec3 pearlOrchid = mixOklab(uColors[1], mixOklab(uColors[4], vec3(0.95, 0.92, 1.0), 0.40), 0.45);
  vec3 ring[6];
  ring[0] = uColors[0]; // sky
  ring[1] = seafoam;    // glacial aqua-mint
  ring[2] = uColors[0]; // sky
  ring[3] = uColors[1]; // indigo
  ring[4] = orchid;     // cobalt-orchid
  ring[5] = pearlOrchid; // luminous periwinkle-rose pearl
  float x = fract(t) * 6.0;
  int i = int(floor(x));
  float f = smoothstep(0.0, 1.0, fract(x));
  return mixOklab(ring[i % 6], ring[(i + 1) % 6], f);
}

// Smooth C1 cubic-filtered lookup of the fluid velocity field to prevent bilinear texel creases
vec2 sampleFieldSmooth(vec2 uv) {
  vec2 texSize = vec2(textureSize(uField, 0));
  vec2 coord = uv * texSize - 0.5;
  vec2 f = fract(coord);
  vec2 smoothF = f * f * (3.0 - 2.0 * f);
  vec2 sampleUv = (floor(coord) + smoothF + 0.5) / texSize;
  return texture(uField, sampleUv).rg;
}

float evalSwirlRipple(vec2 uv, vec2 aspect) {
  float rippleCrest = 0.0;
  for (int k = 0; k < 6; k++) {
    vec4 swirl = uSwirls[k];
    if (swirl.w == 0.0) continue;
    vec2 delta = (uv - swirl.xy) * aspect;
    float dist = length(delta);
    float r1 = dist - swirl.z * 1.05;
    float r2 = dist - swirl.z * 1.48;
    float r3 = dist - swirl.z * 0.68;
    rippleCrest += (exp(-r1 * r1 * 120.0) + 0.55 * exp(-r2 * r2 * 85.0) - 0.35 * exp(-r3 * r3 * 140.0)) * abs(swirl.w);
  }
  return rippleCrest;
}

vec2 stirCoords(vec2 uv, vec2 aspect, out float wakeEnergy) {
  vec2 fieldVec = sampleFieldSmooth(uv);
  wakeEnergy = clamp(length(fieldVec) * 3.2, 0.0, 1.0);
  vec2 st = uv - fieldVec * 1.45;
  for (int k = 0; k < 6; k++) {
    vec4 swirl = uSwirls[k];
    if (swirl.w == 0.0) continue;
    vec2 delta = (st - swirl.xy) * aspect;
    float angle = swirl.w * exp(-dot(delta, delta) / (swirl.z * swirl.z));
    float ca = cos(angle);
    float sa = sin(angle);
    st = swirl.xy + vec2(ca * delta.x - sa * delta.y, sa * delta.x + ca * delta.y) / aspect;
  }
  return st;
}

// Sculpted 3D MultiGravity liquid silk pleats — Lipschitz-bounded loop so no razor caustic scars form
vec3 evalSilk(vec2 st, vec2 aspect, float t) {
  vec2 centered = st * 2.0 - 1.0;
  float portrait = step(1.08, aspect.y);
  vec2 framedAspect = mix(aspect, vec2(aspect.x * 0.94, aspect.y * 0.80), portrait);
  vec2 uv = centered * framedAspect * mix(0.84, 0.92, portrait);
  uv.x -= portrait * 0.08;
  float rot = mix(-0.42, -0.52, portrait);
  uv = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * uv;
  uv += (uMouse - 0.5) * 0.18;

  // Curved architectural S-drape warp across all four quadrants
  uv.x += 0.34 * cos(uv.y * 1.18 - 0.55 + t * 0.20);
  uv.y += 0.22 * sin(uv.x * 1.10 + 0.35 - t * 0.16);

  float d = -t * 0.24;
  float a = 0.0;
  float coupling = 0.40 * tanh(uv.x * 0.80);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    a += cos(fi - d - a * coupling);
    d += sin(uv.y * (0.65 * fi + 0.45) + a * 0.62);
  }
  d += t * 0.24;

  float bend = 0.48 * sin(uv.y * 1.25 + 0.65) + 0.32 * cos(uv.x * 0.85 - 0.45);
  // Bounded harmonic superposition yields broad, supple silk billows with zero razor cliff creases
  float w1 = sin(uv.x * 1.02 + bend + a * 0.54 + 0.72);
  float w2 = cos(uv.y * 1.32 - d * 0.52 + a * 0.40);
  float fold = 0.5 + 0.34 * w1 + 0.16 * w2;
  float phase = 0.10 + a * 0.064 + d * 0.050 + uv.x * 0.078 + uv.y * 0.042;
  float ribbon = smoothstep(0.16, 0.90, 0.5 + 0.5 * sin(a * 0.82 - d * 0.60 + 0.30));
  return vec3(fold, phase, ribbon);
}

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / max(mr, 1.0);

  float wake = 0.0;
  vec2 st = stirCoords(vUv, aspect, wake);
  float ripple = evalSwirlRipple(vUv, aspect);
  vec3 s0 = evalSilk(st, aspect, uTime);

  // Analytical silk & swirl slope + wide-baseline wake slope (zero texel Venetian-blind stripes!)
  vec2 eps = vec2(2.0) / max(uResolution, vec2(1.0));
  vec3 sx = evalSilk(st + vec2(eps.x, 0.0), aspect, uTime);
  vec3 sy = evalSilk(st + vec2(0.0, eps.y), aspect, uTime);
  float rx = evalSwirlRipple(vUv + vec2(eps.x, 0.0), aspect);
  float ry = evalSwirlRipple(vUv + vec2(0.0, eps.y), aspect);
  vec2 wakeEps = vec2(1.25) / vec2(textureSize(uField, 0));
  float wakeDx = clamp(length(texture(uField, vUv - vec2(wakeEps.x, 0.0)).rg) * 3.0, 0.0, 1.0)
               - clamp(length(texture(uField, vUv + vec2(wakeEps.x, 0.0)).rg) * 3.0, 0.0, 1.0);
  float wakeDy = clamp(length(texture(uField, vUv - vec2(0.0, wakeEps.y)).rg) * 3.0, 0.0, 1.0)
               - clamp(length(texture(uField, vUv + vec2(0.0, wakeEps.y)).rg) * 3.0, 0.0, 1.0);
  float dSilkX = (s0.x - sx.x) * 44.0 + (ripple - rx) * 14.0 + wakeDx * 3.8;
  float dSilkY = (s0.x - sy.x) * 44.0 + (ripple - ry) * 14.0 + wakeDy * 3.8;
  vec3 normal = normalize(vec3(dSilkX, dSilkY, 1.0));

  vec3 lightDir = normalize(vec3(0.45 + (uMouse.x - 0.5) * 0.90, 0.56 + (uMouse.y - 0.5) * 0.90, 0.84));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  float ndh = max(dot(normal, halfVec), 0.0);
  float specBroad = pow(ndh, 7.0);
  float specSharp = pow(ndh, 24.0);
  float slope = 1.0 - max(normal.z, 0.0);

  float isWide = step(1.05, aspect.x);
  vec2 textRadii = isWide > 0.5 ? vec2(0.35, 0.30) : vec2(0.50, 0.37);
  vec2 tb = (vUv - vec2(0.5, 0.49)) / textRadii;
  float perimeter = smoothstep(0.08, 1.12, dot(tb, tb));

  vec3 coolAtmosphere = mixOklab(uColors[0], uColors[1], 0.5 + 0.5 * sin(s0.y * 3.0 + vUv.x * 1.4));
  vec3 prism = samplePalette(s0.y + s0.z * 0.22 + uTime * 0.012);
  float waveRim = smoothstep(0.14, 0.62, abs(ripple) + wake * 0.85);
  // Keep iridescence anchored to spatial flow + gentle wake shimmer (never sharp slope highlighter seams)
  float prismFocus = clamp(0.28 + s0.z * 0.48 + slope * 0.35 + waveRim * 0.42, 0.0, 1.0);
  vec3 iridescent = mixOklab(coolAtmosphere, prism, smoothstep(0.14, 0.88, prismFocus));

  vec3 alabaster = vec3(0.954, 0.970, 0.996);
  vec3 pearlWhite = vec3(0.996, 0.998, 1.0);
  float colorDensity = mix(0.15, 0.78, perimeter) * (0.46 + 0.54 * s0.z) + clamp(slope * 0.24 + waveRim * 0.22, 0.0, 0.28);
  colorDensity *= mix(0.92, 1.0, 1.0 - smoothstep(0.92, 1.0, vUv.y));

  vec3 valleyCol = mixOklab(alabaster, iridescent, clamp(colorDensity * 0.94, 0.0, 0.80));
  vec3 ridgeCol = mixOklab(pearlWhite, iridescent, clamp(colorDensity * 0.24, 0.0, 0.26));

  vec3 col = mixOklab(valleyCol, ridgeCol, smoothstep(0.12, 0.86, s0.x));
  float crestLight = clamp(specSharp * 0.54 + specBroad * 0.28 + smoothstep(0.76, 0.98, s0.x) * 0.32 + max(ripple, 0.0) * 0.26, 0.0, 0.94);
  col = mix(col, vec3(1.0), crestLight);

  vec2 toPtr = (vUv - uPointer.xy) * aspect;
  float ptrGlow = uPointer.z * exp(-dot(toPtr, toPtr) / 0.11);
  col = mix(col, mixOklab(vec3(1.0), mixOklab(uColors[0], uColors[1], 0.35), 0.30), clamp(ptrGlow * 0.32 + wake * 0.24 + waveRim * 0.20, 0.0, 0.42));

  col += (hash(gl_FragCoord.xy + uSeed) - 0.5) * 0.007;
  col = clamp(col, 0.0, 1.0);

  // Clean full-bleed top edge + curved bottom dissolve into #ffffff
  float waveEdge = (s0.x - 0.5) * 0.075 + (s0.z - 0.5) * 0.045;
  float bottomFade = smoothstep(0.015, 0.21, vUv.y + waveEdge);
  col = mix(vec3(1.0), col, bottomFade);

  fragColor = vec4(col, 1.0);
}
`;

const DEFAULT_COLOR_TOKENS = [
  '--palette-brand-sky',
  '--palette-brand-indigo',
  '--palette-brand-mint',
  '--palette-brand-amber',
  '--palette-brand-rose',
] as const;

const FALLBACK_COLORS: [number, number, number][] = [
  [0.22, 0.74, 0.97],
  [0.51, 0.55, 0.97],
  [0.2, 0.83, 0.6],
  [0.98, 0.75, 0.14],
  [0.96, 0.45, 0.71],
];

function parseHexColor(value: string): [number, number, number] | null {
  const hex = /^#?([0-9a-f]{6})$/i.exec(value.trim());
  if (!hex) return null;
  const raw = hex[1]!;
  return [
    parseInt(raw.slice(0, 2), 16) / 255,
    parseInt(raw.slice(2, 4), 16) / 255,
    parseInt(raw.slice(4, 6), 16) / 255,
  ];
}

function resolvePalette(element: Element): Float32Array {
  const computed = getComputedStyle(element);
  const out = new Float32Array(15);
  DEFAULT_COLOR_TOKENS.forEach((token, idx) => {
    const parsed = parseHexColor(computed.getPropertyValue(token)) ?? FALLBACK_COLORS[idx]!;
    out[idx * 3] = parsed[0];
    out[idx * 3 + 1] = parsed[1];
    out[idx * 3 + 2] = parsed[2];
  });
  return out;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export type IridescentSilkProps = {
  className?: string;
};

type Swirl = { x: number; y: number; age: number };

/**
 * WebGL2 fluid iridescent silk hero background inspired by React Bits Iridescence & Silk.
 * Pointer movement stirs a 2D velocity field and clicks spawn decaying fluid vortices.
 */
export function IridescentSilk({ className }: IridescentSilkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = vertex && fragment ? gl.createProgram() : null;
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uField = gl.getUniformLocation(program, 'uField');
    const uSwirls = gl.getUniformLocation(program, 'uSwirls');
    const uColors = gl.getUniformLocation(program, 'uColors');
    const uSeed = gl.getUniformLocation(program, 'uSeed');

    const fieldTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const palette = resolvePalette(container);
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery?.matches ?? false;

    const state = {
      width: 1,
      height: 1,
      time: 0,
      mouseX: 0.5,
      mouseY: 0.5,
      presence: 0,
      cols: 0,
      rows: 0,
      field: new Float32Array(0),
      scratch: new Float32Array(0),
      fieldActive: false,
      swirls: [] as Swirl[],
      seed: 0,
    };
    const pointer = { x: 0.5, y: 0.5, inside: false, tracked: false };
    const swirlData = new Float32Array(MAX_SWIRLS * 4);
    let raf = 0;
    let last = 0;
    let visible = true;
    let pageVisible = document.visibilityState !== 'hidden';
    let lost = false;

    const layoutField = () => {
      const cols = FIELD_COLUMNS;
      const rows = clamp(Math.round((cols * state.height) / Math.max(1, state.width)), 6, 96);
      if (cols === state.cols && rows === state.rows) return;
      state.cols = cols;
      state.rows = rows;
      state.field = new Float32Array(cols * rows * 2);
      state.scratch = new Float32Array(cols * rows * 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, cols, rows, 0, gl.RG, gl.FLOAT, state.field);
    };

    const brush = (x: number, y: number, dx: number, dy: number) => {
      const { cols, rows, field } = state;
      if (!cols || !rows) return;
      const radius = 0.22;
      const aspect = state.width / Math.max(1, state.height);
      const fromCol = Math.max(0, Math.floor((x - radius / aspect) * cols));
      const toCol = Math.min(cols - 1, Math.ceil((x + radius / aspect) * cols));
      const fromRow = Math.max(0, Math.floor((y - radius) * rows));
      const toRow = Math.min(rows - 1, Math.ceil((y + radius) * rows));
      for (let row = fromRow; row <= toRow; row++) {
        for (let col = fromCol; col <= toCol; col++) {
          const ox = ((col + 0.5) / cols - x) * aspect;
          const oy = (row + 0.5) / rows - y;
          const t = 1 - (ox * ox + oy * oy) / (radius * radius);
          if (t <= 0) continue;
          const i = (row * cols + col) * 2;
          const px = field[i]! + dx * t * t * 10.5;
          const py = field[i + 1]! + dy * t * t * 10.5;
          const length = Math.hypot(px, py);
          const limit = 0.56;
          const k = length > 0 ? (limit * Math.tanh(length / limit)) / length : 0;
          field[i] = px * k;
          field[i + 1] = py * k;
        }
      }
      state.fieldActive = true;
    };

    const relaxField = (dt: number) => {
      const { cols, rows, field, scratch } = state;
      const decay = Math.exp(-dt * 0.85);
      let peak = 0;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 2;
          const l = (row * cols + Math.max(0, col - 1)) * 2;
          const r = (row * cols + Math.min(cols - 1, col + 1)) * 2;
          const u = (Math.max(0, row - 1) * cols + col) * 2;
          const b = (Math.min(rows - 1, row + 1) * cols + col) * 2;
          for (let c = 0; c < 2; c++) {
            const val =
              (field[i + c]! * 12 + field[l + c]! + field[r + c]! + field[u + c]! + field[b + c]!) /
              16;
            scratch[i + c] = val * decay;
            peak = Math.max(peak, Math.abs(scratch[i + c]!));
          }
        }
      }
      field.set(scratch);
      if (peak < 0.0004) {
        field.fill(0);
        state.fieldActive = false;
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(1, rect.width);
      const cssH = Math.max(1, rect.height);
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(PIXEL_BUDGET / (cssW * cssH)),
      );
      const w = Math.max(1, Math.round(cssW * ratio));
      const h = Math.max(1, Math.round(cssH * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      state.width = w;
      state.height = h;
      layoutField();
    };

    const drawFrame = () => {
      if (lost || !state.cols || !state.rows) return;
      gl.viewport(0, 0, state.width, state.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        state.cols,
        state.rows,
        gl.RG,
        gl.FLOAT,
        state.field,
      );

      swirlData.fill(0);
      state.swirls.forEach((swirl, k) => {
        const radius = 0.28 * (1 + 0.4 * swirl.age);
        const ease = Math.exp(-swirl.age * 1.25) - Math.exp(-swirl.age * 9);
        const fade = Math.min(1, (SWIRL_LIFE - swirl.age) / 0.8);
        swirlData.set([swirl.x, swirl.y, radius, 1.35 * ease * fade * (0.28 / radius) ** 2], k * 4);
      });

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1i(uField, 0);
      gl.uniform2f(uResolution, state.width, state.height);
      gl.uniform1f(uTime, state.time);
      gl.uniform2f(uMouse, state.mouseX, state.mouseY);
      gl.uniform3f(uPointer, pointer.x, pointer.y, state.presence);
      gl.uniform4fv(uSwirls, swirlData);
      gl.uniform3fv(uColors, palette);
      gl.uniform1f(uSeed, state.seed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const step = (now: number) => {
      raf = 0;
      if (lost) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!reduced) {
        state.time += dt * 0.42;
        state.seed = Math.floor(now / 42) % 997;
      }

      const targetX = pointer.tracked ? pointer.x : 0.5;
      const targetY = pointer.tracked ? pointer.y : 0.5;
      const follow = 1 - Math.exp(-dt * 5);
      state.mouseX += (targetX - state.mouseX) * follow;
      state.mouseY += (targetY - state.mouseY) * follow;
      state.presence += ((pointer.inside ? 1 : 0) - state.presence) * (1 - Math.exp(-dt * 4));

      if (state.fieldActive) relaxField(dt);
      state.swirls = state.swirls.filter((swirl) => {
        swirl.age += dt;
        return swirl.age < SWIRL_LIFE;
      });

      drawFrame();
      if (!reduced && visible && pageVisible) {
        raf = requestAnimationFrame(step);
      }
    };

    const wake = () => {
      if (reduced) {
        drawFrame();
        return;
      }
      if (raf || lost || !visible || !pageVisible) return;
      last = 0;
      raf = requestAnimationFrame(step);
    };

    const locate = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / Math.max(1, rect.width),
        y: 1 - (event.clientY - rect.top) / Math.max(1, rect.height),
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === 'touch') return;
      const { x, y } = locate(event);
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      if (inside && pointer.inside) {
        brush(x, y, x - pointer.x, y - pointer.y);
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
      if (inside) pointer.tracked = true;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduced) return;
      const { x, y } = locate(event);
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      if (state.swirls.length >= MAX_SWIRLS) state.swirls.shift();
      state.swirls.push({ x, y, age: 0 });
    };

    const onLeave = () => {
      pointer.inside = false;
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onRestored = () => setGeneration((v) => v + 1);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) drawFrame();
    });
    resizeObserver.observe(container);

    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      wake();
    });
    intersection.observe(container);

    const onVisibility = () => {
      pageVisible = document.visibilityState !== 'hidden';
      wake();
    };
    const onMotionChange = () => {
      reduced = motionQuery?.matches ?? false;
      if (reduced) {
        cancelAnimationFrame(raf);
        raf = 0;
        drawFrame();
      } else {
        wake();
      }
    };

    motionQuery?.addEventListener?.('change', onMotionChange);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      motionQuery?.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (!gl.isContextLost()) {
        gl.deleteTexture(fieldTexture);
        gl.deleteBuffer(buffer);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    };
  }, [generation]);

  return (
    <div
      ref={containerRef}
      className={[styles.root, 'no-print', className].filter(Boolean).join(' ')}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
