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

// Round 2: Logarithmic orbital gravity wells, pure chroma transitions, anti-blotch fwidth, responsive text sanctuary
const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uCursor;
uniform float uCursorActive;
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

// High-purity spectrum interpolation (sky -> indigo -> rose -> amber -> mint)
vec3 sampleSpectrum(float t) {
  float x = fract(t) * 5.0;
  int i = int(floor(x));
  float f = smoothstep(0.0, 1.0, fract(x));
  vec3 c0 = uColors[i % 5];
  vec3 c1 = uColors[(i + 1) % 5];
  // Preserve brightness/saturation in midpoints so transitions never go muddy
  vec3 mixed = mix(c0, c1, f);
  float peak = max(max(mixed.r, mixed.g), mixed.b);
  float targetPeak = mix(max(max(c0.r, c0.g), c0.b), max(max(c1.r, c1.g), c1.b), f);
  return mixed * (targetPeak / max(peak, 0.001));
}

float wellPotential(vec2 p, vec2 center, float radius) {
  float d2 = dot(p - center, p - center);
  return 0.5 * log(1.0 + (radius * radius) / (d2 + 0.14));
}

void main() {
  float minDim = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / max(minDim, 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.0;
  vec2 cursor = (uCursor - 0.5) * aspect * 2.0;

  // Macro orbital gravity wells (smooth, sweeping gravitational lensing)
  float t = uTime;
  vec2 w0 = vec2(-1.15 + 0.28 * cos(t * 0.24),  0.48 + 0.18 * sin(t * 0.31));
  vec2 w1 = vec2( 1.18 + 0.26 * sin(t * 0.21),  0.42 + 0.22 * cos(t * 0.29));
  vec2 w2 = vec2(-0.88 + 0.24 * sin(t * 0.19), -0.58 + 0.16 * cos(t * 0.25));
  vec2 w3 = vec2( 0.96 + 0.25 * cos(t * 0.23), -0.52 + 0.20 * sin(t * 0.27));

  // Cursor gravitational lens: physically bends space-time coordinates radially
  vec2 toCursor = p - cursor;
  float dc = length(toCursor);
  float lensStrength = (0.28 + 0.32 * uCursorActive) * exp(-dc * dc * 1.15);
  vec2 warpedP = p - normalize(toCursor + 1e-4) * lensStrength * 0.42;

  // Gentle large-scale spacetime current (low frequency, zero noisy clutter)
  vec2 flow = vec2(
    snoise(warpedP * 0.42 + vec2(t * 0.055, -t * 0.035)),
    snoise(warpedP * 0.42 + vec2(-t * 0.042, t * 0.05) + 5.7)
  );
  vec2 sp = warpedP + flow * 0.28;

  float g0 = wellPotential(sp, w0, 1.35);
  float g1 = wellPotential(sp, w1, 1.35);
  float g2 = wellPotential(sp, w2, 1.25);
  float g3 = wellPotential(sp, w3, 1.25);
  float gc = wellPotential(p, cursor, 0.95 + 0.45 * uCursorActive);

  // Expanding click shockwave ripple
  float waveR = uPulseAge * 2.2;
  float waveBand = exp(-pow((dc - waveR) * 5.0, 2.0)) * uPulse;
  float shock = waveBand * sin((dc - waveR) * 24.0) * 0.18;

  float baseWave = snoise(sp * 0.55 + vec2(t * 0.04, 0.0)) * 0.38;
  float phi = (g0 + g1 + g2 + g3) * 0.92 + gc * (0.65 + 0.55 * uCursorActive) + baseWave + shock;

  // Screen-space anti-aliased isolines with clamped fwidth to prevent blotches
  float density = 6.2;
  float scaled = phi * density;
  float fw = clamp(fwidth(scaled), 0.002, 0.35);
  float distMinor = abs(fract(scaled - 0.5) - 0.5) / fw;
  float lineMinor = 1.0 - smoothstep(0.25, 1.35, distMinor);

  float majorScaled = phi * (density * 0.25);
  float fwMajor = clamp(fwidth(majorScaled), 0.002, 0.35);
  float distMajor = abs(fract(majorScaled - 0.5) - 0.5) / fwMajor;
  float lineMajor = 1.0 - smoothstep(0.35, 1.55, distMajor);

  // Clean architectural base + vivid spectrum on wells, cursor & shockwave
  float wellFocus = clamp((g0 + g1 + g2 + g3) * 0.22 + gc * (0.45 + 0.5 * uCursorActive) + waveBand * 1.4, 0.0, 1.0);
  float hueArg = atan(p.y - cursor.y * 0.4, p.x - cursor.x * 0.4) / 6.2831853 + phi * 0.14 + t * 0.025;
  vec3 spec = sampleSpectrum(hueArg);
  // Deepen very bright yellow/mint slightly for crisp visibility on white
  vec3 vividSpec = mix(spec, spec * spec * 0.85, 0.28);
  vec3 coolBase = vec3(0.46, 0.54, 0.72);
  vec3 lineColor = mix(coolBase, vividSpec, smoothstep(0.15, 0.85, wellFocus));

  // Soft atmospheric aura around wells & cursor
  float cursorGlow = exp(-dc * dc * 1.8) * (0.10 + 0.14 * uCursorActive) + waveBand * 0.18;
  float wellGlow = (exp(-dot(p - w0, p - w0) * 1.4) + exp(-dot(p - w1, p - w1) * 1.4) +
                    exp(-dot(p - w2, p - w2) * 1.4) + exp(-dot(p - w3, p - w3) * 1.4)) * 0.045;

  // Editorial text sanctuary: keeps headline, lead, CTAs & version bar clean while framing them
  vec2 textBox = (vUv - vec2(0.5, 0.49)) / vec2(aspect.x > 1.1 ? 0.32 : 0.42, 0.34);
  float textMask = smoothstep(0.45, 1.35, dot(textBox, textBox));
  float linePresence = mix(0.14, 1.0, textMask);

  // Smooth fade at top & bottom boundaries into #ffffff
  float edgeFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.88, vUv.y);

  float minorAlpha = lineMinor * mix(0.20, 0.38, wellFocus) * linePresence * edgeFade;
  float majorAlpha = lineMajor * mix(0.38, 0.68, wellFocus) * linePresence * edgeFade;
  float glowAlpha = clamp((cursorGlow + wellGlow) * edgeFade * mix(0.45, 1.0, textMask), 0.0, 0.28);

  vec3 glowColor = mix(vec3(0.75, 0.85, 1.0), spec, 0.75);
  vec3 outRgb = glowColor * glowAlpha;
  float outA = glowAlpha;

  outRgb = outRgb * (1.0 - minorAlpha) + lineColor * minorAlpha;
  outA = 1.0 - (1.0 - outA) * (1.0 - minorAlpha);

  outRgb = outRgb * (1.0 - majorAlpha) + lineColor * majorAlpha;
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

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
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
    const uPulse = gl.getUniformLocation(program, 'uPulse');
    const uPulseAge = gl.getUniformLocation(program, 'uPulseAge');
    const uColors = gl.getUniformLocation(program, 'uColors');
    const palette = resolvePalette(container);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const size = { width: 1, height: 1 };
    const cursor = { x: 0.5, y: 0.52, tx: 0.5, ty: 0.52, active: 0, targetActive: 0 };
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
        cursor.tx = 0.5 + Math.sin(time * 0.35) * 0.22;
        cursor.ty = 0.52 + Math.cos(time * 0.27) * 0.14;
      }
      const follow = 1 - Math.exp(-6.5 * dt);
      cursor.x += (cursor.tx - cursor.x) * follow;
      cursor.y += (cursor.ty - cursor.y) * follow;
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
    <div ref={containerRef} className={[styles.root, 'no-print', className].filter(Boolean).join(' ')}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
