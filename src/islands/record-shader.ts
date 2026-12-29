/** How far the picture goes, in radii of the record. The rest is only its light. */
export const REACH = 1.25

export const vertexShader = 'attribute vec2 position; varying vec2 vPoint; void main() { vPoint = position * float(' + REACH + '); gl_Position = vec4(position, 0.0, 1.0); }'

/**
 * A gramophone record that loses its mind: first it warps, then it cracks and its grooves no longer meet,
 * and at last they stand up as the fibers of an iris around a slit. The colors are the ones of the app.
 */
export const fragmentShader = /* glsl */ `
precision highp float;
varying vec2 vPoint;
uniform sampler2D uEmblem;
uniform float uPixel;
uniform float uTurn;
uniform float uTime;
uniform float uWarp;
uniform float uCrack;
uniform float uEye;
uniform vec2 uGaze;

const float TAU = 6.2831853;
const vec3 LAMP = vec3(0.902, 0.741, 0.49);
const vec3 BRASS = vec3(0.753, 0.627, 0.502);
const vec3 TEAL = vec3(0.27, 0.6, 0.53);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float ridge(float x) { return 1.0 - abs(2.0 * x - 1.0); }

void main() {
  vec2 p = vPoint;
  float flat_r = length(p);
  float a = atan(p.y, p.x);
  float spun = a + uTurn;

  // Warped: the edge goes up and down as it turns
  float r = flat_r + uWarp * (1.0 - 0.6 * uEye) * (0.022 * sin(a * 2.0 + uTurn * 2.0) + 0.012 * sin(a * 3.0 + uTurn * 3.0 + 1.0)) * smoothstep(0.25, 1.0, flat_r);

  // Cracked: each shard slides a little, and the grooves stop meeting
  float bent = fract(spun / TAU + 0.035 * (noise(vec2(flat_r * 7.0, 3.0)) - 0.5) + 0.02 * (noise(vec2(flat_r * 23.0, 9.0)) - 0.5));
  float shard = floor(bent * 7.0);
  float toCrack = abs(fract(bent * 7.0 + 0.5) - 0.5) / 7.0 * TAU * max(flat_r, 0.05);
  r += uCrack * (1.0 - uEye) * (hash(vec2(shard, 4.0)) - 0.5) * 0.07 * smoothstep(0.36, 0.45, flat_r);

  float disc = smoothstep(uPixel, -uPixel, r - 1.0);
  vec2 dir = p / max(flat_r, 1e-4);

  // The record
  float fine = smoothstep(0.011, 0.004, uPixel);
  float groove = sin(r * 430.0 + noise(vec2(spun * 6.0, r * 40.0)) * 2.5 * uWarp);
  float gap = smoothstep(0.012, 0.0, abs(r - 0.52)) + smoothstep(0.012, 0.0, abs(r - 0.69)) + smoothstep(0.012, 0.0, abs(r - 0.86));
  float lamp = pow(abs(cos(a - 0.95)), 14.0) + 0.45 * pow(abs(cos(a - 0.42)), 70.0);
  float sheen = 0.55 + 0.65 * noise(vec2(r * 95.0, 2.0)) * (0.7 + 0.3 * noise(vec2(cos(spun), sin(spun)) * 3.0 + r * 9.0));
  vec3 vinyl = vec3(0.03, 0.026, 0.023) + 0.018 * groove * fine;
  vinyl += mix(LAMP, TEAL, uEye * 0.8) * lamp * sheen * (0.42 + 0.16 * groove * fine) * (1.0 - 0.7 * clamp(gap, 0.0, 1.0));
  vinyl += BRASS * (smoothstep(0.012, 0.002, abs(r - 0.985)) * (0.18 + 0.5 * lamp));
  float crack = uCrack * (1.0 - uEye) * smoothstep(0.34, 0.42, flat_r);
  vinyl *= 1.0 - 0.9 * crack * smoothstep(0.009 + uPixel, 0.0, toCrack);
  vinyl += LAMP * 0.35 * crack * smoothstep(0.006 + uPixel, 0.0, abs(toCrack - 0.012));

  // Its label, with the emblem
  float c = cos(uTurn), s = sin(uTurn);
  vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y) / 0.36;
  float emblem = texture2D(uEmblem, q * vec2(0.62, -0.62) + 0.5).a * step(max(abs(q.x), abs(q.y)), 0.8);
  vec3 label = mix(vec3(0.17, 0.105, 0.06), vec3(0.1, 0.066, 0.042), flat_r / 0.36) * (0.85 + 0.3 * noise(q * 30.0));
  label = mix(label, mix(BRASS, LAMP, 0.4) * (0.75 + 0.35 * q.y), emblem);
  label = mix(label, BRASS * (0.8 + 0.6 * lamp), smoothstep(0.006 + uPixel, 0.002, abs(flat_r - 0.33)) + 0.5 * smoothstep(0.004 + uPixel, 0.0, abs(flat_r - 0.31)));
  label *= smoothstep(0.018, 0.026, flat_r);
  vec3 color = mix(vinyl, label, smoothstep(uPixel, -uPixel, flat_r - 0.36));

  // The eye that was under it. It does not turn: it looks
  if (uEye > 0.0) {
    vec2 e = p - uGaze * 0.07 * uEye;
    float er = length(e);
    vec2 ray = e / max(er, 1e-4);
    float curl = 0.35 * noise(ray * 4.0 + er * 3.0);
    vec2 bend = ray + curl * vec2(-ray.y, ray.x) * 0.22;
    float fibers = pow(ridge(noise(bend * 13.0 + er * 1.6)), 2.2) * 0.75 + pow(ridge(noise(bend * 31.0 - er * 2.0)), 3.0) * 0.6;
    fibers *= 0.55 + 0.75 * noise(ray * 5.0 + er * 6.0);
    // The slit opens where the label was
    float tall = mix(0.36, 0.84, uEye);
    float wide = mix(0.36, 0.115, smoothstep(0.1, 1.0, uEye)) * (1.0 + 0.06 * sin(uTime * 0.9));
    float slit = abs(e.x) - wide * pow(max(0.0, 1.0 - e.y * e.y / (tall * tall)), 0.8);
    float ember = exp(-max(slit, 0.0) * 6.5);
    vec3 iris = mix(TEAL, vec3(0.95, 0.52, 0.19), clamp(ember * 1.1 - 0.12, 0.0, 1.0)) * (0.05 + 1.15 * fibers * fibers + 0.35 * fibers);
    iris += TEAL * 0.12 * smoothstep(0.4, 0.85, er);
    iris *= smoothstep(1.0, 0.84, r) * smoothstep(-0.004, 0.03, slit);
    // One thread of light on the cornea
    iris += vec3(0.8, 1.0, 0.93) * 0.4 * smoothstep(0.014, 0.0, abs(length(p - vec2(0.05, -0.08)) - 0.72)) * smoothstep(0.93, 1.0, dot(dir, normalize(vec2(0.55, 0.83))));
    // From the slit out
    float front = smoothstep(0.0, 0.25, uEye * 1.35 - flat_r * 0.9);
    color = mix(color, iris, front);
  }

  float beyond = max(0.0, r - 1.0);
  vec3 light = mix(LAMP * 0.1, TEAL * 0.36, uEye) * exp(-beyond * 11.0) * smoothstep(0.25, 0.06, beyond);
  color = mix(light, color, disc);
  color += (hash(gl_FragCoord.xy) - 0.5) / 160.0 * disc;
  gl_FragColor = vec4(max(color, 0.0), disc);
}
`
