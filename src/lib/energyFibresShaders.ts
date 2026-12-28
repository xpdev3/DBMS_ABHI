/**
 * GLSL for the Energy Fibres film. The geometry is instanced; the expensive
 * curve evaluation stays on the GPU and is shared by ribbons and wall beads.
 */
const common = /* glsl */ `
#define PI 3.141592653589793
uniform float uTime;
uniform float uStory;
uniform float uMode;
uniform float uReveal;
uniform float uDensity;
uniform float uLength;
uniform float uSpread;
uniform float uOriginX;
uniform float uOriginY;
uniform float uWallX;
uniform float uWallY;
uniform float uWave;
uniform float uCurl;
uniform float uDroop;
uniform float uRoll;
uniform float uTwist;
uniform float uRadius;
uniform float uScale;
uniform float uPush;
uniform float uDriftX;
uniform float uDriftY;
uniform float uTilt;
uniform float uInnerRadius;
uniform float uOuterRadius;
uniform float uFocus;
uniform float uDof;
uniform float uWidth;
uniform float uDpr;
uniform float uPixelWorld;
uniform float uOpacity;
uniform float uPortrait;
uniform float uHalfWidth;
uniform float uHalfHeight;
uniform vec3 uHighlight;
uniform vec3 uGold;
uniform vec3 uDeep;
attribute vec4 aSeed;
attribute vec4 aSeed2;

vec2 energyOrigin() {
  return vec2((uOriginX - 0.5) * 2.0 * uHalfWidth, (0.5 - uOriginY) * 2.0 * uHalfHeight);
}

vec2 energyRotate(vec2 value, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * value;
}

vec3 energyFanPoint(float t, vec4 seed, vec4 seed2) {
  float arc = clamp(t, 0.0, 1.0);
  float angle0 = (seed.x - 0.5) * uSpread;
  float s0 = mix(0.25, 1.1, seed.y);
  float bendMix = seed.z;
  float phase = seed2.x * 2.0 * PI;
  float frequency = mix(1.6, 3.6, seed2.y);
  float speed = mix(0.4, 1.2, seed2.z);
  float amplitude = mix(0.06, 0.2, seed2.w) * uWave;
  float length = uLength * uHalfWidth * mix(0.82, 1.18, seed2.w);
  vec2 origin = energyOrigin();
  vec2 point = origin;
  for (int i = 0; i < 20; i++) {
    float s = arc * (float(i) + 0.5) / 20.0;
    float early = 1.0 - exp(-s / s0);
    float late = 1.0 - exp(-(s * s) / (s0 * s0));
    float bend = mix(early, late, bendMix);
    float wave = sin(s * frequency + phase - uTime * speed * 1.4) * amplitude * smoothstep(0.0, 0.35, s);
    float curl = uCurl * seed2.w * (1.0 - seed.z) * angle0 * 0.55;
    float angle = angle0 * bend + wave + curl * s - uDroop * s * s;
    angle = clamp(angle, -1.62, 1.62);
    vec2 direction = vec2(-cos(angle), sin(angle));
    point += direction * (length * arc / 20.0);
  }
  point = origin + energyRotate(point - origin, uRoll);
  point += vec2(uDriftX, uDriftY);
  float depthOffset = (seed.y - 0.5) * 0.12;
  return vec3(point, depthOffset);
}

vec3 energyHourglassPoint(float t, vec4 seed, vec4 seed2) {
  float ordered = floor(seed.x * 72.0) / 72.0;
  float angle = ordered * 2.0 * PI + uRoll;
  float end = abs(t * 2.0 - 1.0);
  float radius = uRadius * (0.06 + 0.94 * pow(max(end, 0.001), 1.25));
  float twisted = angle + uTwist * (t - 0.5);
  vec3 point = vec3(cos(twisted) * radius, (t - 0.5) * 2.0 * uRadius, sin(twisted) * radius);
  point *= uScale;
  float c = cos(uTilt);
  float s = sin(uTilt);
  point.yz = mat2(c, -s, s, c) * point.yz;
  point.xy += vec2(uDriftX, uDriftY);
  return point;
}

vec3 energyTubeControl(int index) {
  if (index == 0) return vec3(-1.40, -0.80, 0.00);
  if (index == 1) return vec3(-0.90, 0.20, 0.00);
  if (index == 2) return vec3(-0.20, 0.65, 0.10);
  if (index == 3) return vec3(0.55, 0.35, 0.00);
  if (index == 4) return vec3(0.85, -0.35, -0.10);
  if (index == 5) return vec3(0.25, -0.75, 0.00);
  if (index == 6) return vec3(-0.45, -0.45, 0.10);
  if (index == 7) return vec3(-0.75, 0.15, 0.20);
  if (index == 8) return vec3(-0.15, 0.55, 0.10);
  if (index == 9) return vec3(0.65, 0.25, 0.00);
  if (index == 10) return vec3(1.10, -0.25, -0.10);
  if (index == 11) return vec3(0.55, -0.65, 0.00);
  if (index == 12) return vec3(-0.20, -0.35, 0.10);
  if (index == 13) return vec3(-0.65, 0.25, 0.20);
  if (index == 14) return vec3(0.10, 0.65, 0.10);
  return vec3(1.35, 0.15, 0.00);
}

vec3 energyCatmull(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
  float t2 = t * t;
  float t3 = t2 * t;
  return 0.5 * ((2.0 * p1) + (-p0 + p2) * t + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3);
}

vec3 energyTubePath(float t) {
  float scaled = clamp(t, 0.0, 0.9999) * 15.0;
  int index = int(floor(scaled));
  float local = fract(scaled);
  vec3 p0 = energyTubeControl(max(index - 1, 0));
  vec3 p1 = energyTubeControl(index);
  vec3 p2 = energyTubeControl(min(index + 1, 15));
  vec3 p3 = energyTubeControl(min(index + 2, 15));
  return energyCatmull(p0, p1, p2, p3, local);
}

vec3 energyTubePoint(float t, vec4 seed, vec4 seed2) {
  vec3 point = energyTubePath(t);
  vec3 tangent = normalize(energyTubePath(min(t + 0.002, 1.0)) - energyTubePath(max(t - 0.002, 0.0)) + vec3(0.0001));
  vec3 normal = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)) + vec3(0.0001));
  vec3 binormal = normalize(cross(tangent, normal));
  float phase = seed2.x * 2.0 * PI;
  float radius = uRadius * mix(0.72, 1.28, seed.y);
  point += (normal * cos(phase) + binormal * sin(phase)) * radius;
  point *= uScale;
  point.z += uPush * 4.4;
  point.x += uDriftX;
  point.y += uDriftY;
  float c = cos(uTilt);
  float s = sin(uTilt);
  point.yz = mat2(c, -s, s, c) * point.yz;
  return point;
}

vec3 energyIrisPoint(float t, vec4 seed, vec4 seed2) {
  float ordered = floor(seed.x * 720.0) / 720.0;
  float angle = ordered * 2.0 * PI;
  float radius = mix(uInnerRadius, uOuterRadius, t) * mix(0.86, 1.10, seed.y);
  vec3 point = vec3(cos(angle) * radius, sin(angle) * radius * 0.72, (1.0 - t) * 0.08);
  point *= uScale;
  float c = cos(uTilt);
  float s = sin(uTilt);
  point.yz = mat2(c, -s, s, c) * point.yz;
  point.xy += vec2(uDriftX, uDriftY);
  return point;
}

vec3 energyStrandPoint(float t, vec4 seed, vec4 seed2) {
  if (uMode < 0.5 || (uMode > 0.5 && uMode < 2.5)) return energyFanPoint(t, seed, seed2);
  if (uMode < 3.5) return energyHourglassPoint(t, seed, seed2);
  if (uMode < 4.5) return energyTubePoint(t, seed, seed2);
  return energyIrisPoint(t, seed, seed2);
}

vec3 energyWallPoint(vec4 seed, vec4 seed2) {
  float angle0 = (seed.x - 0.5) * uSpread;
  float s0 = mix(0.25, 1.1, seed.y);
  float phase = seed2.x * 2.0 * PI;
  float frequency = mix(1.6, 3.6, seed2.y);
  float speed = mix(0.4, 1.2, seed2.z);
  float amplitude = mix(0.06, 0.2, seed2.w) * uWave;
  float length = uLength * uHalfWidth * mix(0.82, 1.18, seed2.w);
  vec2 origin = energyOrigin();
  vec2 point = origin;
  float wall = (uWallX - 0.5) * 2.0 * uHalfWidth;
  for (int i = 0; i < 28; i++) {
    float s = (float(i) + 0.5) / 28.0;
    float early = 1.0 - exp(-s / s0);
    float late = 1.0 - exp(-(s * s) / (s0 * s0));
    float bend = mix(early, late, seed.z);
    float wave = sin(s * frequency + phase - uTime * speed * 1.4) * amplitude * smoothstep(0.0, 0.35, s);
    float curl = uCurl * seed2.w * (1.0 - seed.z) * angle0 * 0.55;
    float angle = clamp(angle0 * bend + wave + curl * s - uDroop * s * s, -1.62, 1.62);
    vec2 next = point + vec2(-cos(angle), sin(angle)) * (length / 28.0);
    if ((point.x - wall) * (next.x - wall) <= 0.0) {
      float fraction = abs(next.x - point.x) < 0.00001 ? 0.0 : (wall - point.x) / (next.x - point.x);
      return vec3(mix(point, next, fraction), 0.0);
    }
    point = next;
  }
  return vec3(point, 0.0);
}
`;

export const strandVertexShader = /* glsl */ `
${common}
varying float vSide;
varying float vAlpha;
varying float vRim;
varying vec3 vColor;

void main() {
  float segment = position.x;
  float side = position.y;
  float reveal = clamp(uReveal, 0.0, 1.0);
  float visible = step(segment, reveal + 0.0001);
  float t = segment * reveal;
  vec3 point = energyStrandPoint(t, aSeed, aSeed2);
  vec3 before = energyStrandPoint(max(0.0, t - 0.002), aSeed, aSeed2);
  vec3 after = energyStrandPoint(min(1.0, t + 0.002), aSeed, aSeed2);
  vec2 tangent = normalize(after.xy - before.xy + vec2(0.0001));
  vec2 normal = vec2(-tangent.y, tangent.x);
  float depth = max(0.2, 6.0 - point.z);
  float dof = abs(depth - uFocus) * uDof;
  float width = uWidth * uDpr * uPixelWorld * (6.0 / depth) * (0.55 + 0.9 * aSeed2.y) + dof * uPixelWorld;
  point.xy += normal * side * width * 0.5;
  float density = step(aSeed2.x, uDensity);
  float tip = 1.0 - smoothstep(0.94, 1.0, segment);
  float originFade = smoothstep(0.0, 0.09, segment);
  float dofAlpha = 1.0 - clamp(dof * 0.35, 0.0, 0.75);
  vAlpha = uOpacity * density * tip * visible * dofAlpha * originFade;
  vSide = side;
  float rim = abs(cos(aSeed2.x * 2.0 * PI));
  vRim = rim * rim;
  vColor = mix(uDeep, uGold, clamp(segment * 1.4, 0.0, 1.0));
  if (uMode > 3.5 && uMode < 4.5) vColor = mix(uDeep, uHighlight, vRim);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
}
`;

export const strandFragmentShader = /* glsl */ `
uniform float uMode;
uniform vec3 uHighlight;
uniform vec3 uDeep;
varying float vSide;
varying float vAlpha;
varying float vRim;
varying vec3 vColor;
void main() {
  float x = vSide;
  float body = exp(-x * x * 2.4);
  float core = exp(-x * x * 14.0);
  float alpha = (body * 0.55 + core * 0.85) * vAlpha * 0.16;
  vec3 color = mix(vColor, uHighlight, core * 0.85);
  if (uMode > 3.5 && uMode < 4.5) color = mix(uDeep, uHighlight, vRim * 0.92);
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

export const wallVertexShader = /* glsl */ `
${common}
uniform float uWallOpacity;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec3 point = energyWallPoint(aSeed, aSeed2);
  float depth = max(0.2, 6.0 - point.z);
  float random = aSeed2.w;
  float big = step(0.93, aSeed2.x);
  float size = mix(3.0 + random * random * 10.0, (3.0 + random * random * 10.0) * 7.0, big);
  size *= (6.0 / depth) * mix(1.0, 0.65, uPortrait) * uDpr;
  gl_PointSize = clamp(size, 1.0, mix(13.0, 110.0, big));
  vAlpha = uWallOpacity * step(aSeed2.x, uDensity) * mix(0.7, 1.9, random) * mix(1.0, 0.16, big);
  vColor = mix(uGold, uHighlight, random);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
}
`;

export const wallFragmentShader = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float distanceToCenter = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = exp(-distanceToCenter * distanceToCenter * 4.0) * vAlpha;
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(vColor * alpha, alpha);
}
`;

export const bokehVertexShader = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform float uDpr;
uniform float uHalfWidth;
uniform float uHalfHeight;
uniform float uPortrait;
attribute vec4 aSeed;
varying float vAlpha;
varying vec3 vColor;
void main() {
  float drift = fract(aSeed.x - uTime * 0.003);
  float x = drift;
  float y = aSeed.y + sin(uTime * 0.22 + aSeed.z * 6.2831) * 0.025;
  vec3 point = vec3((x - 0.5) * 2.0 * uHalfWidth, (0.5 - y) * 2.0 * uHalfHeight, -0.4);
  float size = (10.0 + aSeed.w * aSeed.w * 150.0) * uDpr * mix(1.0, 0.72, uPortrait);
  gl_PointSize = clamp(size, 10.0, 160.0);
  vAlpha = uOpacity * 0.12;
  vColor = mix(vec3(0.65, 0.42, 0.16), vec3(1.0, 0.90, 0.68), aSeed.w);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
}
`;

export const bokehFragmentShader = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = exp(-d * d * 3.0) * vAlpha;
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(vColor * alpha, alpha);
}
`;

export const toneCurveShader = {
  uniforms: {
    tDiffuse: { value: null },
    uStage: { value: null },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uStage;
    varying vec2 vUv;
    void main() {
      vec3 color = max(texture2D(tDiffuse, vUv).rgb, vec3(0.0));
      vec3 mapped = 1.0 - exp(-color * 0.95);
      vec3 stage = max(uStage, vec3(0.0));
      gl_FragColor = vec4(mapped + stage * (1.0 - clamp(mapped, 0.0, 1.0)), 1.0);
    }
  `,
};
