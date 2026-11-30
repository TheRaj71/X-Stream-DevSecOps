import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import "./voice-orb.css";

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const WAVE_SHADER = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;

const float PI = 3.14159265359;

vec3 vibrantPalette(float t) {
  t = fract(t);
  vec3 c0 = vec3(0.15, 0.45, 1.00);
  vec3 c1 = vec3(0.58, 0.24, 0.98);
  vec3 c2 = vec3(0.96, 0.20, 0.70);
  vec3 c3 = vec3(1.00, 0.50, 0.12);
  vec3 c4 = vec3(0.18, 0.88, 0.96);
  float seg = t * 5.0;
  float idx = floor(seg);
  float f = smoothstep(0.0, 1.0, fract(seg));
  vec3 colorA = c0;
  vec3 colorB = c1;
  if (idx < 0.5) { colorA = c0; colorB = c1; }
  else if (idx < 1.5) { colorA = c1; colorB = c2; }
  else if (idx < 2.5) { colorA = c2; colorB = c3; }
  else if (idx < 3.5) { colorA = c3; colorB = c4; }
  else { colorA = c4; colorB = c0; }
  return mix(colorA, colorB, f);
}

vec3 spectral(float x) {
  return vibrantPalette(x / 4.0);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 resolution = iResolution.xy;
  float aspect = resolution.x / resolution.y;
  vec2 point = (fragCoord + 0.5) * 2.0 / resolution - 1.0;
  point.x *= aspect;

  float time = iTime;
  float low = 0.55 + 0.45 * sin(time * 0.8) * sin(time * 0.37 + 1.0);
  float mid = 0.52 + 0.42 * sin(time * 1.7 + 2.0) * sin(time * 0.53);
  float high = 0.48 + 0.38 * sin(time * 2.9 + 4.0) * sin(time * 0.71 + 2.0);

  point /= 0.6;
  float normalizedX = point.x / max(aspect, 1.0);
  float envelope = cos(PI * 0.5 * min(abs(0.9 * normalizedX), 1.0));
  envelope *= envelope;

  float drift = mod(time, 20.0 * PI) * 2.4;
  float amplitude = 0.32 + 0.06 * low;
  float aberration = 2.6 + 0.8 * mid + 0.5 * high;
  float thickness = 0.024;
  float softness = 0.032;
  vec3 color = vec3(0.0);

  for (int i = 0; i < 4; i++) {
    float slice = float(i);
    vec3 hue = vibrantPalette(slice / 4.0 + time * 0.045);
    float shift = mix(-aberration, aberration, slice / 3.0);
    float lineY = (amplitude + 0.06 * mid + 0.06 * high) * envelope * sin(point.x * 1.0 + drift + shift);
    float distanceToLine = abs(point.y - lineY);
    float glow = 0.043 / (sqrt(distanceToLine * distanceToLine + softness * softness) + thickness);
    color += hue * glow;
  }

  float centerY = amplitude * envelope * sin(point.x * 1.1 + drift);
  float centerDistance = abs(point.y - centerY);
  color += vec3(1.0, 0.99, 0.97) * (0.042 / (sqrt(centerDistance * centerDistance + softness * softness) + thickness));

  float sideFade = exp(-pow(normalizedX * 1.55, 2.0));
  float verticalFade = smoothstep(1.0, 0.08, abs((fragCoord.y / resolution.y) * 2.0 - 1.0));
  color *= sideFade * verticalFade;
  color = pow(max(color, 0.0), vec3(1.08));
  color *= 1.85;

  color = min(color, 1.0);
  float alpha = smoothstep(0.015, 0.22, max(max(color.r, color.g), color.b));
  fragColor = vec4(color, alpha);
}

void main() {
  mainImage(gl_FragColor, gl_FragCoord.xy);
}`;

const FLUID_DOTS_SHADER = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;

const float TAU = 6.28318530718;

vec3 vibrantPalette(float t) {
  t = fract(t);
  vec3 c0 = vec3(0.15, 0.45, 1.00);
  vec3 c1 = vec3(0.58, 0.24, 0.98);
  vec3 c2 = vec3(0.96, 0.20, 0.70);
  vec3 c3 = vec3(1.00, 0.50, 0.12);
  vec3 c4 = vec3(0.18, 0.88, 0.96);
  float seg = t * 5.0;
  float idx = floor(seg);
  float f = smoothstep(0.0, 1.0, fract(seg));
  vec3 colorA = c0;
  vec3 colorB = c1;
  if (idx < 0.5) { colorA = c0; colorB = c1; }
  else if (idx < 1.5) { colorA = c1; colorB = c2; }
  else if (idx < 2.5) { colorA = c2; colorB = c3; }
  else if (idx < 3.5) { colorA = c3; colorB = c4; }
  else { colorA = c4; colorB = c0; }
  return mix(colorA, colorB, f);
}

vec3 hue(float h) {
  return vibrantPalette(h);
}

float metaball(vec2 point, vec2 center, float radius) {
  float distanceToCenter = length(point - center);
  return radius * radius / max(distanceToCenter * distanceToCenter, 0.0008);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 resolution = iResolution.xy;
  vec2 point = (2.0 * fragCoord - resolution) / min(resolution.x, resolution.y);
  float time = iTime;
  vec3 color = vec3(0.0);
  float field = 0.0;

  for (int i = 0; i < 6; i++) {
    float item = float(i);
    float angle = item / 6.0 * TAU + time * 0.55;
    float pulse = 0.45 + 0.15 * sin(time * 1.7 + item);
    vec2 center = vec2(cos(angle), sin(angle)) * pulse * (0.28 + 0.05 * sin(time + item));
    float energy = metaball(point, center, 0.06 + 0.012 * sin(time * 2.1 + item));
    field += energy;
    color += hue(item / 6.0 + time * 0.05) * energy;
  }

  color = color / max(field, 0.001);
  float alpha = smoothstep(0.55, 1.55, field);
  float glow = smoothstep(0.12, 1.9, field) * 0.9;
  vec3 finalColor = color * glow + vec3(0.1, 0.16, 0.4) * alpha;
  finalColor *= 1.15;
  float finalAlpha = smoothstep(0.02, 0.4, max(max(finalColor.r, finalColor.g), finalColor.b));
  fragColor = vec4(finalColor, finalAlpha);
}

void main() {
  mainImage(gl_FragColor, gl_FragCoord.xy);
}`;

const SHADERS = {
  wave: WAVE_SHADER,
  "fluid-dots": FLUID_DOTS_SHADER,
};

export function SiriWave({
  variant = "wave",
  size = 420,
  renderScale = 0.75,
  className,
  style,
  ...props
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return undefined;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(log || "shader compile error");
      }
      return shader;
    };

    const program = gl.createProgram();
    const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, SHADERS[variant] || WAVE_SHADER);
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "iResolution");
    const time = gl.getUniformLocation(program, "iTime");
    const dimension = Math.round(size * renderScale);
    canvas.width = dimension;
    canvas.height = dimension;
    gl.viewport(0, 0, dimension, dimension);
    gl.clearColor(0, 0, 0, 0);

    const start = performance.now();
    let raf = 0;
    const frame = () => {
      const seconds = (performance.now() - start) / 1000;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(resolution, dimension, dimension);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(buffer);
    };
  }, [variant, size, renderScale]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("block bg-transparent", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    />
  );
}

export function VoiceOrb({ className, ...props }) {
  return (
    <div
      className={cn("voice-orb-container", className)}
      aria-hidden="true"
      {...props}
    >
      <div className="voice-orb">
        <div className="voice-orb-inner" />
        <div className="voice-orb-inner" />
      </div>
    </div>
  );
}

export default SiriWave;
