import { useEffect, useRef, useState } from 'react';
import styles from './GravityMesh.module.css';

const PIXEL_BUDGET = 2.6e6;

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Round 9: Isotropic screen-space circular nodes, chromatic spectrum order (no olive), balanced idle amber-rose, velocity-reactive cursor wake
const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uCursor;
uniform float uCursorActive;
uniform float uCursorSpeed;
uniform float uPulse;
uniform float uPulseAge;
uniform vec3 uColors[5];

in vec2 vUv;
out vec4 fragColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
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
  float chromaA = length(la.yz);
  float chromaB = length(lb.yz);
  float targetC = mix(chromaA, chromaB, t);
  float curC = length(mixed.yz);
  if (curC > 1e-4) mixed.yz *= targetC / curC;
  return oklabToRgb(mixed);
}

// Keep white-background readability crisp while keeping gold & emerald vibrant (never olive)
vec3 lightModeLab(vec3 rgb) {
  vec3 lab = rgbToOklab(rgb);
  float hueDeg = degrees(atan(lab.z, lab.y));
  float warmth = clamp(1.0 - abs(hueDeg - 95.0) / 55.0, 0.0, 1.0);
  float ceiling = 0.65 + 0.14 * warmth * warmth * (3.0 - 2.0 * warmth);
  if (lab.x > ceiling) {
    float boost = 1.0 + (lab.x - ceiling) * 1.45;
    lab = vec3(ceiling, lab.y * boost, lab.z * boost);
  }
  return oklabToRgb(lab);
}

// Chromatic order: sky -> indigo -> rose -> amber -> mint -> sky
vec3 sampleSpectrum(float t) {
  vec3 ring[5];
  ring[0] = uColors[0]; // sky
  ring[1] = uColors[1]; // indigo
  ring[2] = uColors[4]; // rose
  ring[3] = uColors[3]; // amber
  ring[4] = uColors[2]; // mint
  float x = fract(t) * 5.0;
  int i = int(floor(x));
  float f = smoothstep(0.0, 1.0, fract(x));
  return mixOklab(ring[i % 5], ring[(i + 1) % 5], f);
}

float aaLine(float value, float widthMin, float widthMax) {
  float fw = clamp(fwidth(value), 0.0015, 0.28);
  float d = abs(fract(value - 0.5) - 0.5) / fw;
  return 1.0 - smoothstep(widthMin, widthMax, d);
}

float wellPotential(vec2 p, vec2 center, float radius, float soften) {
  float d2 = dot(p - center, p - center);
  return 0.5 * log(1.0 + (radius * radius) / (d2 + soften));
}

vec2 softDir(vec2 v, float eps) {
  return v * inversesqrt(dot(v, v) + eps);
}

void main() {
  float minDim = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / max(minDim, 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.0;
  vec2 cursor = (uCursor - 0.5) * aspect * 2.0;

  float isWide = step(1.05, aspect.x);
  float spreadX = isWide > 0.5 ? clamp(aspect.x * 0.65, 0.88, 1.14) : 0.60;
  float spreadY = isWide > 0.5 ? 0.62 : clamp(aspect.y * 0.45, 0.60, 0.82);
  float t = uTime;

  vec2 w0 = vec2(-0.88 * spreadX + 0.16 * cos(t * 0.26),  0.60 * spreadY + 0.12 * sin(t * 0.33));
  vec2 w1 = vec2( 0.88 * spreadX + 0.16 * sin(t * 0.22),  0.56 * spreadY + 0.14 * cos(t * 0.29));
  vec2 w2 = vec2(-0.82 * spreadX + 0.16 * sin(t * 0.20), -0.60 * spreadY + 0.12 * cos(t * 0.25));
  vec2 w3 = vec2( 0.84 * spreadX + 0.16 * cos(t * 0.24), -0.56 * spreadY + 0.13 * sin(t * 0.28));

  vec2 flow = vec2(
    snoise(p * 0.42 + vec2(t * 0.06, -t * 0.04)),
    snoise(p * 0.42 + vec2(-t * 0.045, t * 0.055) + 5.7)
  );
  vec2 sp = p + flow * 0.18;

  float g0 = wellPotential(sp, w0, 1.48, 0.15);
  float g1 = wellPotential(sp, w1, 1.48, 0.15);
  float g2 = wellPotential(sp, w2, 1.44, 0.15);
  float g3 = wellPotential(sp, w3, 1.44, 0.15);

  vec2 toCursor = p - cursor;
  float dc = length(toCursor);
  float kineticBoost = uCursorSpeed * 0.32;
  float gc = wellPotential(mix(p, sp, 0.18), cursor, 0.92 + 0.54 * uCursorActive + kineticBoost, 0.18);

  // Expanding gravitational shockwave + crisp crest ring
  float waveR = uPulseAge * 2.6;
  float waveBand = exp(-pow((dc - waveR) * 4.4, 2.0)) * uPulse;
  float waveCrest = exp(-pow((dc - waveR) * 14.0, 2.0)) * uPulse;
  float shock = waveBand * cos((dc - waveR) * 15.0) * 0.38;

  // Tilted geodesic spacetime lattice + screen-space isotropic circular nodal dots
  vec2 lensOffset =
    softDir(p - w0, 0.14) * g0 * 0.15 +
    softDir(p - w1, 0.14) * g1 * 0.15 +
    softDir(p - w2, 0.14) * g2 * 0.15 +
    softDir(p - w3, 0.14) * g3 * 0.15 +
    softDir(toCursor, 0.12) * (gc * (0.16 + 0.20 * uCursorActive) + waveBand * 0.22);
  vec2 warped = sp - lensOffset;
  vec2 rotMesh = vec2(warped.x + warped.y, warped.y - warped.x) * 2.25;
  float meshX = aaLine(rotMesh.x, 0.15, 1.10);
  float meshY = aaLine(rotMesh.y, 0.15, 1.10);
  float meshGrid = max(meshX, meshY);

  vec2 cellOffset = abs(fract(rotMesh - 0.5) - 0.5);
  vec2 fwMesh = clamp(fwidth(rotMesh), vec2(0.002), vec2(0.28));
  float nodeDist = length(cellOffset / fwMesh);
  float meshNodes = 1.0 - smoothstep(1.15, 2.45, nodeDist);

  float baseWave = snoise(sp * 0.50 + vec2(t * 0.045, -t * 0.02)) * 0.24;
  float phi = (g0 + g1 + g2 + g3) * 0.94 + gc * (0.58 + 0.74 * uCursorActive + kineticBoost * 0.8) + baseWave + shock;

  // Equipotential contour isolines + soft luminous major-contour bloom + kinetic phase wave
  float density = 7.4;
  float lineMinor = aaLine(phi * density, 0.22, 1.25);
  float lineMajor = aaLine(phi * (density * 0.25), 0.38, 1.54);
  float majorHalo = aaLine(phi * (density * 0.25), 1.0, 4.2);
  float shellPulse = 0.80 + 0.20 * sin(phi * 4.4 - t * 2.2);

  // OKLab-clean 4-orb MultiGravity palette (Sky TL, Indigo TR, Mint BL, Rose+Amber BR)
  float p0 = pow(max(g0, 0.001), 3.6);
  float p1 = pow(max(g1, 0.001), 3.6);
  float p2 = pow(max(g2, 0.001), 3.6);
  float p3 = pow(max(g3, 0.001), 3.6);
  float pSum = p0 + p1 + p2 + p3;

  vec3 cSky    = vec3(0.02, 0.62, 0.98);
  vec3 cIndigo = vec3(0.36, 0.36, 0.96);
  vec3 cMint   = vec3(0.03, 0.72, 0.52);
  vec3 cAmber  = vec3(0.96, 0.56, 0.06);
  vec3 cRose   = vec3(0.92, 0.24, 0.58);
  // Spatial gradient across bottom-right orb keeps both warm amber-gold and coral-rose visible at all times
  float warmMix = clamp(0.48 + 0.35 * sin(t * 0.4 + p.x * 1.1 + p.y * 1.4), 0.15, 0.85);
  vec3 cWell3  = mixOklab(cRose, cAmber, warmMix);

  vec3 labWell =
    rgbToOklab(cSky)    * (p0 / pSum) +
    rgbToOklab(cIndigo) * (p1 / pSum) +
    rgbToOklab(cMint)   * (p2 / pSum) +
    rgbToOklab(cWell3)  * (p3 / pSum);
  vec3 wellHue = oklabToRgb(labWell);

  // Branch-cut-free cursor spectrum with warmth-compensated lightness ceiling
  float angleWeight = smoothstep(0.14, 0.72, dc);
  float cursorAngle = atan(toCursor.y, toCursor.x) / 6.2831853 + t * 0.04;
  vec3 rawSpec = lightModeLab(sampleSpectrum(cursorAngle + phi * 0.06));
  vec3 cursorCore = mixOklab(cIndigo, cSky, 0.5 + 0.5 * sin(t * 0.8));
  vec3 cursorSpec = mixOklab(cursorCore, rawSpec, angleWeight);

  float cursorMix = smoothstep(0.24, 1.12, gc * (0.28 + 0.84 * uCursorActive + kineticBoost * 0.6) + waveBand * 1.5);
  vec3 spectrum = mixOklab(wellHue, cursorSpec, cursorMix);

  float wellFocus = clamp((g0 + g1 + g2 + g3) * 0.28 + gc * (0.34 + 0.62 * uCursorActive + kineticBoost * 0.5) + waveBand * 1.6, 0.0, 1.0);
  vec3 coolIndigo = vec3(0.42, 0.50, 0.86);
  vec3 contourColor = mixOklab(coolIndigo, spectrum, smoothstep(0.04, 0.60, wellFocus));

  float cursorGlow = exp(-dc * dc * 1.45) * (0.065 + 0.14 * uCursorActive + kineticBoost * 0.07) + waveBand * 0.20 + waveCrest * 0.24;
  float wellGlow = (exp(-dot(p - w0, p - w0) * 1.15) + exp(-dot(p - w1, p - w1) * 1.15) +
                    exp(-dot(p - w2, p - w2) * 1.15) + exp(-dot(p - w3, p - w3) * 1.15)) * (isWide > 0.5 ? 0.09 : 0.11);

  vec2 textRadii = isWide > 0.5 ? vec2(0.34, 0.36) : vec2(0.55, 0.42);
  vec2 textBox = (vUv - vec2(0.5, 0.49)) / textRadii;
  float textMask = smoothstep(0.48, 1.42, dot(textBox, textBox));
  float linePresence = mix(0.08, 1.0, textMask);

  float cornerDist = length(vUv - 0.5);
  float meshFieldFade = smoothstep(0.88, 0.22, cornerDist - wellFocus * 0.55);
  float edgeFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);

  float meshAlpha = (meshGrid * mix(0.05, 0.15, wellFocus) * meshFieldFade + meshNodes * (0.14 + 0.30 * wellFocus) * meshFieldFade) * linePresence * edgeFade;
  float minorAlpha = (lineMinor * mix(0.24, 0.44, wellFocus) * shellPulse + waveCrest * lineMinor * 0.26) * linePresence * edgeFade;
  float haloLineAlpha = majorHalo * 0.12 * wellFocus * shellPulse * linePresence * edgeFade;
  float majorAlpha = (lineMajor * mix(0.50, 0.84, wellFocus) * shellPulse + waveCrest * 0.28) * linePresence * edgeFade;
  float glowAlpha = clamp((cursorGlow + wellGlow) * edgeFade * mix(0.32, 1.0, textMask), 0.0, 0.34);

  vec3 glowColor = mix(vec3(0.86, 0.92, 1.0), spectrum, 0.90);
  vec3 outRgb = glowColor * glowAlpha;
  float outA = glowAlpha;

  vec3 meshColor = mixOklab(vec3(0.48, 0.56, 0.82), spectrum, 0.38);
  outRgb = outRgb * (1.0 - meshAlpha) + meshColor * meshAlpha;
  outA = 1.0 - (1.0 - outA) * (1.0 - meshAlpha);

  outRgb = outRgb * (1.0 - haloLineAlpha) + spectrum * haloLineAlpha;
  outA = 1.0 - (1.0 - outA) * (1.0 - haloLineAlpha);

  outRgb = outRgb * (1.0 - minorAlpha) + contourColor * minorAlpha;
  outA = 1.0 - (1.0 - outA) * (1.0 - minorAlpha);

  outRgb = outRgb * (1.0 - majorAlpha) + contourColor * majorAlpha;
  outA = 1.0 - (1.0 - outA) * (1.0 - majorAlpha);

  fragColor = vec4(outRgb, outA);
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

export type GravityMeshProps = {
  className?: string;
};

/**
 * WebGL2 Gravitational Contour Mesh hero background.
 * Renders anti-aliased equipotential contour lines around orbiting gravity wells
 * and a spring-damped cursor well.
 */
export function GravityMesh({ className }: GravityMeshProps) {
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
    const uCursor = gl.getUniformLocation(program, 'uCursor');
    const uCursorActive = gl.getUniformLocation(program, 'uCursorActive');
    const uCursorSpeed = gl.getUniformLocation(program, 'uCursorSpeed');
    const uPulse = gl.getUniformLocation(program, 'uPulse');
    const uPulseAge = gl.getUniformLocation(program, 'uPulseAge');
    const uColors = gl.getUniformLocation(program, 'uColors');
    const palette = resolvePalette(container);

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery?.matches ?? false;
    const size = { width: 1, height: 1 };
    const cursor = { x: 0.5, y: 0.52, tx: 0.5, ty: 0.52, active: 0, targetActive: 0, speed: 0 };
    let pulse = 0;
    let pulseAge = 0;
    let time = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let pageVisible = document.visibilityState !== 'hidden';
    let lost = false;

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
      size.width = w;
      size.height = h;
    };

    const drawFrame = () => {
      if (lost) return;
      gl.viewport(0, 0, size.width, size.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uResolution, size.width, size.height);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uCursor, cursor.x, cursor.y);
      gl.uniform1f(uCursorActive, cursor.active);
      gl.uniform1f(uCursorSpeed, cursor.speed);
      gl.uniform1f(uPulse, pulse);
      gl.uniform1f(uPulseAge, pulseAge);
      gl.uniform3fv(uColors, palette);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const step = (now: number) => {
      raf = 0;
      if (lost) return;
      const dt = Math.min(Math.max((now - last) / 1000 || 0, 0), 1 / 30);
      last = now;
      time += dt;

      if (cursor.targetActive < 0.5) {
        cursor.tx = 0.5 + Math.sin(time * 0.3) * 0.24;
        cursor.ty = 0.52 + Math.sin(time * 0.6) * 0.11;
      }
      const follow = 1 - Math.exp(-6.5 * dt);
      const prevX = cursor.x;
      const prevY = cursor.y;
      cursor.x += (cursor.tx - cursor.x) * follow;
      cursor.y += (cursor.ty - cursor.y) * follow;
      const instantSpeed =
        dt > 1e-4 ? Math.min(1.0, (Math.hypot(cursor.x - prevX, cursor.y - prevY) / dt) * 0.45) : 0;
      cursor.speed += (instantSpeed - cursor.speed) * (1 - Math.exp(-8.0 * dt));
      cursor.active += (cursor.targetActive - cursor.active) * follow;
      pulse = Math.max(0, pulse - dt * 0.9);
      pulseAge += dt;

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
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        cursor.targetActive = 0;
        return;
      }
      cursor.targetActive = 1;
      cursor.tx = (event.clientX - rect.left) / Math.max(rect.width, 1);
      cursor.ty = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduced) return;
      const rect = container.getBoundingClientRect();
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      ) {
        pulse = 1;
        pulseAge = 0;
      }
    };

    const onLeave = () => {
      cursor.targetActive = 0;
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
