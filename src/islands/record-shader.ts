export const vertexShader = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

/**
 * A gramophone record that loses its mind, seen from the needle, as a landscape: first it warps, then it breaks into
 * shards with something lit under them, and at last the camera rises over it and the grooves stand up as the fibers of
 * an iris around a slit. The colors are the ones of the app.
 */
export const fragmentShader = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uEmblem;
/** Of the canvas, in pixels. */
uniform vec2 uSize;
/** Where the hole of the record is on the canvas, from the middle, in halves of its height. */
uniform vec2 uPlace;
/** How far the camera is from above, in radians, how far it is, and how much it closes in. */
uniform vec3 uCamera;
uniform float uTurn;
uniform float uTime;
uniform float uWarp;
uniform float uCrack;
uniform float uEye;
uniform float uNeedle;
uniform vec2 uGaze;

const float TAU = 6.2831853;
const vec3 LAMP = vec3(1.0, 0.77, 0.45);
const vec3 BRASS = vec3(0.753, 0.627, 0.502);
const vec3 TEAL = vec3(0.27, 0.66, 0.56);
const float SHARDS = 9.0;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float ridge(float x) { return 1.0 - abs(2.0 * x - 1.0); }

/** Which shard, and how far its nearest edge is. */
vec2 shardAt(vec2 p) {
  float r = length(p);
  float at = (atan(p.y, p.x) + uTurn) / TAU + 0.11 * (noise(vec2(r * 2.6, 3.0)) - 0.5) + 0.012 * (noise(vec2(r * 24.0, 9.0)) - 0.5);
  float cut = fract(at) * SHARDS;
  return vec2(floor(cut), abs(fract(cut + 0.5) - 0.5) / SHARDS * TAU * r);
}

/** The surface of the record: it waves, and each shard has its own height. */
float heightAt(vec2 p) {
  float r = length(p);
  float a = atan(p.y, p.x) + uTurn;
  float calm = 1.0 - uEye;
  float wave = uWarp * calm * (0.06 * sin(a * 2.0) + 0.035 * sin(a * 3.0 + 1.0)) * smoothstep(0.3, 1.0, r);
  float step_ = uCrack * calm * (hash(vec2(shardAt(p).x, 4.0)) - 0.5) * 0.09 * smoothstep(0.36, 0.42, r);
  return wave + step_;
}

float capsule(vec2 p, vec2 a, vec2 b, out float along) {
  vec2 ab = b - a;
  along = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * along);
}

void main() {
  vec2 q = (gl_FragCoord.xy - 0.5 * uSize) / (0.5 * uSize.y) - uPlace;
  float tilt = uCamera.x;
  vec3 eye = uCamera.y * vec3(0.0, -sin(tilt), cos(tilt));
  vec3 ray = normalize(vec3(0.0, sin(tilt), -cos(tilt)) * uCamera.z + vec3(q.x, 0.0, 0.0) + vec3(0.0, cos(tilt), sin(tilt)) * q.y);
  vec3 lampAt = mix(vec3(-0.75, 1.15, 0.75), vec3(-0.5, 0.9, 1.6), uEye);

  // The table under everything, that only shows near the light
  vec3 color = vec3(0.0);
  float toTable = ray.z < -0.001 ? (-0.14 - eye.z) / ray.z : -1.0;
  if (toTable > 0.0) {
    vec2 t = eye.xy + ray.xy * toTable;
    float d = length(t);
    float grain = noise(vec2(t.x * 3.0, t.y * 40.0)) * 0.6 + noise(vec2(t.x * 9.0, t.y * 130.0)) * 0.4;
    color = vec3(0.16, 0.088, 0.047) * (0.4 + 0.8 * grain) * exp(-1.9 * length(t - lampAt.xy * 0.8)) * smoothstep(0.96, 1.4, d) * (1.0 - uEye);
    color += mix(LAMP * 0.05, TEAL * 0.3, uEye) * exp(-6.0 * max(0.0, d - 1.0)) * (0.4 + 0.6 * uEye);
  }

  // Where the ray meets the record. It goes back and forth, because the surface is not flat
  float far = ray.z < -0.001 ? -eye.z / ray.z : -1.0;
  if (far > 0.0) {
    vec2 p = eye.xy + ray.xy * far;
    for (int i = 0; i < 5; i++) {
      far = (heightAt(p) * smoothstep(1.25, 1.02, length(p)) - eye.z) / ray.z;
      p = eye.xy + ray.xy * far;
    }
    float r = length(p);
    float pixel = clamp(fwidth(r), 0.0006, 0.02);
    float disc = smoothstep(pixel, -pixel, r - 1.0);
    if (disc > 0.0) {
      vec2 out_ = p / max(r, 1e-4);
      float spun = atan(p.y, p.x) + uTurn;
      vec2 shard = shardAt(p);

      // Vinyl is a thousand threads around the hole: each one shines where it lies across the light
      vec2 slope = vec2(heightAt(p + vec2(0.012, 0.0)) - heightAt(p - vec2(0.012, 0.0)), heightAt(p + vec2(0.0, 0.012)) - heightAt(p - vec2(0.0, 0.012))) / 0.024;
      slope = clamp(slope, -0.7, 0.7);
      vec3 around = normalize(vec3(-out_.y, out_.x, dot(slope, vec2(-out_.y, out_.x))));
      vec3 toLamp = normalize(lampAt - vec3(p, 0.0));
      vec3 half_ = normalize(toLamp - ray);
      float across = dot(around, half_);
      float thread = sqrt(max(0.0, 1.0 - across * across));
      float near = 1.0 / (0.35 + dot(lampAt.xy - p, lampAt.xy - p));
      float bands = 0.45 + 0.75 * noise(vec2(r * 80.0, 2.0)) + 0.35 * (noise(vec2(r * 260.0, 7.0)) - 0.5);
      float fine = smoothstep(0.008, 0.002, pixel);
      float groove = sin(r * 620.0 + noise(vec2(spun * 5.0, r * 30.0)) * 3.0 * uWarp);
      float quiet = smoothstep(0.012, 0.004, min(min(abs(r - 0.52), abs(r - 0.69)), abs(r - 0.86)));
      float shine = pow(thread, 260.0) * 1.7 + pow(thread, 42.0) * 0.42;
      vec3 vinyl = vec3(0.012, 0.011, 0.011) + LAMP * shine * near * bands * (0.55 + 0.4 * groove * fine) * (1.0 - 0.75 * quiet);
      vinyl += TEAL * 0.05 * pow(1.0 - abs(ray.z), 4.0) * (0.5 + 0.5 * bands);
      vinyl += BRASS * smoothstep(0.014, 0.002, abs(r - 0.988)) * (0.12 + 0.9 * shine * near);
      float dust = step(0.9985, hash(floor(p * 330.0 + uTurn * 0.0)));
      vinyl += LAMP * dust * 0.12 * near * fine;

      // Broken: what is under it shines through
      float broken = uCrack * (1.0 - uEye) * smoothstep(0.35, 0.4, r);
      float gap = mix(0.002, 0.03, hash(vec2(floor(shard.x + 0.5), 11.0))) * uCrack * smoothstep(0.3, 1.0, r);
      float open = broken * smoothstep(gap + pixel, gap * 0.5, shard.y);
      vinyl = mix(vinyl, vec3(0.0), open);
      vinyl += TEAL * (1.4 + 0.5 * sin(uTime * 1.7)) * broken * exp(-shard.y * 30.0) * 0.2;
      vinyl += mix(TEAL * 0.5, vec3(0.62, 1.0, 0.85), smoothstep(gap, 0.0, shard.y)) * open * (0.3 + 0.35 * noise(p * 9.0 + uTime * 0.4));

      // Its label, with the emblem
      float c = cos(uTurn), s = sin(uTurn);
      vec2 l = vec2(c * p.x - s * p.y, s * p.x + c * p.y) / 0.36;
      float emblem = texture(uEmblem, l * vec2(0.62, -0.62) + 0.5).a * step(max(abs(l.x), abs(l.y)), 0.8);
      vec3 paper = vec3(0.3, 0.085, 0.05) * (0.75 + 0.4 * noise(l * 34.0)) * (0.8 + 0.25 * noise(l * 5.0));
      paper = mix(paper, BRASS * 1.15, emblem * 0.92);
      paper = mix(paper, BRASS, smoothstep(0.004 + pixel, 0.001, abs(r - 0.335)) + 0.7 * smoothstep(0.003 + pixel, 0.0, abs(r - 0.315)));
      paper *= 0.18 + 0.62 * near * max(0.0, toLamp.z + 0.25);
      paper *= smoothstep(0.016, 0.024, r);
      vec3 face = mix(vinyl, paper, smoothstep(pixel, -pixel, r - 0.36));

      // The eye that was under it. It does not turn: it looks
      if (uEye > 0.0) {
        vec2 e = p - uGaze * 0.08 * uEye;
        float er = length(e);
        vec2 way = e / max(er, 1e-4);
        float curl = 0.35 * noise(way * 4.0 + er * 3.0);
        vec2 bend = way + curl * vec2(-way.y, way.x) * 0.22;
        float fibers = pow(ridge(noise(bend * 13.0 + er * 1.6)), 2.2) * 0.75 + pow(ridge(noise(bend * 31.0 - er * 2.0)), 3.0) * 0.6;
        fibers *= 0.55 + 0.75 * noise(way * 5.0 + er * 6.0);
        float tall = mix(0.36, 0.86, uEye);
        float wide = mix(0.36, 0.1, smoothstep(0.1, 1.0, uEye)) * (1.0 + 0.08 * sin(uTime * 0.9));
        float slit = abs(e.x) - wide * pow(max(0.0, 1.0 - e.y * e.y / (tall * tall)), 0.8);
        float ember = exp(-max(slit, 0.0) * 6.5);
        vec3 iris = mix(TEAL * vec3(0.75, 0.95, 0.95), vec3(0.95, 0.5, 0.17), clamp(ember * 1.1 - 0.12, 0.0, 1.0)) * (0.03 + 0.95 * fibers * fibers + 0.3 * fibers);
        iris *= smoothstep(1.0, 0.78, r) * smoothstep(-0.004, 0.03, slit);
        // The lid keeps the top in the dark, and the lamp leaves its mark on the wet part
        iris *= 1.0 - 0.75 * smoothstep(0.1, 0.95, p.y);
        float wet = smoothstep(0.07, 0.0, length((p - vec2(-0.27, 0.34)) * vec2(1.0, 1.7)) - 0.045);
        iris += vec3(0.95, 0.9, 0.75) * wet * 0.55;
        face = mix(face, iris, smoothstep(0.0, 0.25, uEye * 1.35 - r * 0.9));
      }
      color = mix(color, face, disc);
    }
  }

  // The arm of the gramophone, a little above the record, and its shadow
  if (uNeedle > 0.0 && ray.z < -0.001) {
    float lift = 0.075;
    vec2 pivot = vec2(1.16, 0.62);
    float reach = 1.13;
    float to = length(pivot);
    float at = mix(0.93, 0.46, 1.0 - uNeedle);
    float open = acos(clamp((to * to + reach * reach - at * at) / (2.0 * to * reach), -1.0, 1.0));
    float toward = atan(-pivot.y, -pivot.x) + open;
    vec2 tip = pivot + reach * vec2(cos(toward), sin(toward));
    vec2 back = pivot - 0.2 * vec2(cos(toward), sin(toward));
    float along;
    vec2 floor_ = eye.xy + ray.xy * (-eye.z / ray.z);
    float shade = capsule(floor_ - vec2(0.05, -0.07), back, tip, along);
    float gone = smoothstep(0.02, 0.12, uNeedle);
    color *= 1.0 - 0.7 * gone * smoothstep(0.06, 0.0, shade);
    vec2 a = eye.xy + ray.xy * ((lift - eye.z) / ray.z);
    float d = capsule(a, back, tip, along);
    float thick = 0.017 + 0.022 * smoothstep(0.86, 0.9, along) + 0.03 * smoothstep(0.14, 0.12, along);
    float edge = fwidth(d) + 0.0005;
    float tube = smoothstep(edge, -edge, d - thick);
    vec2 side = normalize(vec2(-(tip - back).y, (tip - back).x));
    float turned = dot(a - back - (tip - back) * along, side) / thick;
    vec3 metal = BRASS * (0.1 + 0.55 * pow(max(0.0, 1.0 - abs(turned - 0.35)), 2.0)) + LAMP * pow(max(0.0, 1.0 - abs(turned - 0.4) * 2.2), 5.0) * 0.7;
    metal *= 0.45 + 0.6 / (0.5 + dot(lampAt.xy - a, lampAt.xy - a));
    color = mix(color, metal, tube * gone);
  }

  color = 1.0 - exp(-color * 1.35);
  color += (hash(gl_FragCoord.xy) - 0.5) / 170.0;
  outColor = vec4(max(color, 0.0) + vec3(0.0157, 0.0353, 0.0392), 1.0);
}
`
