import { ECLIPSE, RIPPLE_COUNT } from './scene'

export const vertexShader = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`

export const fragmentShader = `
precision highp float;

uniform sampler2D uNoise;
uniform float uFlow;
uniform vec2 uResolution;
uniform float uPixel;
uniform vec3 uDeep;
uniform vec3 uHaze;
uniform vec3 uRim;
uniform vec3 uGlow;
uniform vec2 uParallax;
uniform vec4 uDrag;
uniform vec4 uRipples[${RIPPLE_COUNT}];
uniform vec2 uGaze;
uniform float uCloud;
uniform float uLid;
uniform float uIris;
uniform float uPupil;
uniform float uLoom;
uniform float uFall;
uniform float uCorona;
uniform float uArms;
uniform float uShock;
uniform float uPulse;
uniform float uFocus;

varying vec2 vUv;

const float PI = 3.14159265;
const float FULL_R = ${ECLIPSE.radius};
const float ARMS = 9.0;

// Each octave turned a little, so that the grid of the noise does not show
float clouds(vec2 p) {
  vec4 a = texture2D(uNoise, p * 0.0625);
  vec4 b = texture2D(uNoise, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.17 + 0.37);
  vec4 c = texture2D(uNoise, mat2(0.28, 0.96, -0.96, 0.28) * p * 0.43 + 0.71);
  return a.r * 0.52 + a.g * a.b * 0.3 + b.r * 0.2 + c.b * 0.1 - 0.05;
}

// pow() of a negative number is undefined, and black on some drivers
float square(float x) {
  return x * x;
}

float hash(float n) {
  return fract(sin(n * 91.345) * 47453.545);
}

// How tight the skin is between two arms: the higher, the sharper the corner
const float WEB = 48.0;
// Where the skin ends and the black ring around the eye begins, in radii of the eclipse
const float SOCKET = 0.985;

// The eye, in radii from its center: the whole ball is 1. Fibres run in true polar coordinates,
// whose turn repeats a whole number of times across the noise, so there is no seam behind them.
vec3 drawEye(vec2 q, float r) {
  // Turned a little inside the ball towards what it looks at
  vec2 look = q - uGaze * 0.34 * (1.0 - r * r);
  float e = length(look);
  float turn = atan(look.y, look.x) / (2.0 * PI);

  // The slit: two arcs that meet in sharp points. Breathing with the light and the music, or eating the eye
  float breath = 0.012 * sin(uFlow * 0.9) - 0.03 * uPulse + 0.02 * uFocus;
  float tall = mix(0.8, 2.2, uPupil * uPupil);
  float wide = mix(0.125 + breath, 1.75, pow(uPupil, 1.6));
  float up = abs(look.y) / tall;
  float slit = up < 1.0 ? abs(look.x) - wide * pow(1.0 - up * up, 1.35) : length(vec2(look.x, abs(look.y) - tall));

  // Fibres in three sizes, pulled a little sideways by a slow current
  // Computed, and not read from the noise: its 256 levels would leave the thin fibres in steps
  float bend = 0.014 * sin(turn * 6.0 * PI + e * 3.6 + uFlow * 0.05) + 0.008 * sin(turn * 14.0 * PI - e * 5.0 - uFlow * 0.07);
  float at = turn + bend * e;
  float broad = texture2D(uNoise, vec2(at, e * 0.045)).r;
  float strands = 1.0 - abs(texture2D(uNoise, vec2(at * 3.0, e * 0.07 + 0.2)).g * 2.0 - 1.0) * 2.2;
  float threads = 1.0 - abs(texture2D(uNoise, vec2(at * 4.0, e * 0.1 + 0.6)).b * 2.0 - 1.0) * 2.4;
  // A crest thinner than a pixel breaks into dots: each size fades where its cells, 32 for each turn of the noise, get that small
  float cell = 2.0 * PI * e * FULL_R / 32.0 / uPixel;
  strands = clamp(strands, 0.0, 1.0) * smoothstep(1.5, 5.0, cell / 3.0);
  threads = clamp(threads, 0.0, 1.0) * smoothstep(3.0, 8.0, cell / 4.0);
  float fibres = 0.16 + 0.5 * strands * strands + 0.42 * threads * threads * threads + 0.35 * (broad - 0.35);
  // Crypts: dark hollows between the fibres, longer than they are wide
  float hollow = texture2D(uNoise, vec2(at * 2.0 + 0.13, e * 0.22)).a;
  fibres *= 1.0 - 0.5 * smoothstep(0.52, 0.8, hollow) * smoothstep(0.3, 0.5, e) * smoothstep(0.92, 0.72, e);

  // From the warm heart to the cold of the outer iris: deepest by the slit, brightest halfway, and dark again at the ring
  float outer = smoothstep(0.12, 0.62, e);
  vec3 color = mix(uRim * vec3(1.0, 0.72, 0.42), uGlow * 1.05, outer) * max(fibres - 0.05, 0.0) * mix(1.35, 2.1, outer);
  float limbal = smoothstep(0.95, 0.76, e);
  color *= limbal * limbal;
  // A ball: lit from below through the cornea, and in its own shadow above
  color *= 0.78 + 0.42 * smoothstep(0.5, -0.7, dot(q, vec2(-0.35, 0.94)));

  // The collarette: a frayed ring of embers around the pupil
  float frayed = slit - 0.085 - 0.05 * (broad - 0.5) - 0.022 * strands;
  float ember = exp(-abs(frayed) * 26.0);
  color += uRim * vec3(1.0, 0.66, 0.34) * ember * (0.35 + 0.7 * threads) * (0.75 + 0.7 * uPulse) * limbal;
  color *= smoothstep(0.0, 0.05, slit) * (0.45 + 0.55 * smoothstep(0.0, 0.16, slit));

  // The eyelids are not a circle until the eye is wide open. Both move the same, and none stands out
  float side = clamp(1.0 - q.x * q.x, 0.0, 1.0);
  float under = mix(side, sqrt(side), uLid * uLid) * uLid - abs(q.y);
  // They fade into the disc, softer as they open
  float soft = uPixel / FULL_R + 0.004 + 0.05 * uLid * (1.0 - uLid * uLid * 0.8);
  float open = smoothstep(-soft, soft, under);
  // A thin shadow on the ball
  color *= smoothstep(-0.05, 0.14, under);

  // Wet: only a thin curved thread on the cornea, which follows the look much less than the pupil does
  vec2 lamp = q - uGaze * 0.07;
  float bow = atan(lamp.x, lamp.y) - 0.52;
  float wet = exp(-square((length(lamp) - 0.62) * 75.0)) * exp(-square(bow * 5.5));
  color += mix(uRim, vec3(1.0), 0.6) * wet * 0.55 * smoothstep(0.0, 0.12, under);

  // The lids are the dark itself: no skin, no folds and no edge. The light comes as they open: with
  // all of it in a narrow gap, the eye would start as a bright stripe
  return color * open * smoothstep(0.04, 0.4, uLid);
}

void main() {
  float R = FULL_R * uLoom;
  // In heights of the window, from the center of the eclipse
  vec2 p = vec2((vUv.x - 0.5) * uResolution.x / uResolution.y, vUv.y - 1.0 + ${ECLIPSE.top});

  // The pointer drags the space behind it...
  vec2 toDrag = p - uDrag.xy;
  p -= uDrag.zw * exp(-dot(toDrag, toDrag) * 14.0);

  // ...and leaves slow rings that die out
  for (int i = 0; i < ${RIPPLE_COUNT}; i++) {
    vec4 ripple = uRipples[i];
    vec2 away = p - ripple.xy;
    float d = length(away);
    float ring = (d - ripple.z * 0.2) * 5.0;
    float life = (1.0 - exp(-ripple.z * 4.0)) * exp(-ripple.z * 1.1);
    p += away / (d + 0.001) * sin(ring * 4.5) * exp(-ring * ring) * life * ripple.w * 0.018;
  }

  // The wave that leaves the eclipse as it forms
  float front = length(p) - R - uShock * 1.7;
  float shock = exp(-front * front * 900.0) * (1.0 - uShock) * step(0.001, uShock);
  p -= normalize(p + 1e-5) * shock * 0.05;

  float r = length(p);
  float angle = atan(p.y, p.x);
  vec2 dir = p / (r + 1e-5);
  float beyond = max(0.0, r - R);
  float disc = smoothstep(R + uPixel, R - uPixel, r) * min(1.0, max(uCorona, uCloud * 1.6));

  // Clouds between the stars, bent around the eclipse as the light of the stars is
  vec3 color = vec3(0.0);
  if (disc < 1.0) {
    vec2 sky = dir * (r - R * R * 0.5 / (r + 0.12)) * (1.0 + 0.4 * uFall) - uParallax;
    vec2 q = sky * 2.1 + vec2(uFlow * 0.011, -uFlow * 0.007);
    vec2 warp = vec2(clouds(q * 1.3 + uFlow * 0.012), clouds(q * 1.3 + 7.7 - uFlow * 0.009)) - 0.45;
    float mass = clouds(q + warp * 2.4);
    float veins = clouds(q * 1.7 - warp * 2.6 + 3.1);
    float hue = texture2D(uNoise, q * 0.045 + 0.21).a;
    float body = smoothstep(0.3, 0.78, mass);
    float lanes = smoothstep(0.24, 0.66, veins);
    vec3 far = mix(uDeep, mix(vec3(dot(uDeep, vec3(0.5))), uDeep.brg, 0.45), smoothstep(0.35, 0.7, hue));
    color = mix(far * 0.55, mix(uHaze, far * 1.9, smoothstep(0.4, 0.75, hue)), body * lanes) * (0.2 + 1.7 * body * (0.35 + 0.65 * lanes));
    color *= uCloud * (1.0 - 0.42 * smoothstep(0.35, 1.25, r));
  }

  // Light that escapes around it: streamers, which turn and curl as they go out
  float swirl = angle + 0.9 * beyond + 0.35 * sin(beyond * 7.0 - uFlow * 0.22);
  vec2 ray = vec2(cos(swirl), sin(swirl));
  float streamers = texture2D(uNoise, ray * 0.15 + vec2(uFlow * 0.0021, beyond * 0.05)).r * 0.6
    + texture2D(uNoise, ray * 0.41 - vec2(beyond * 0.12, uFlow * 0.004)).g * 0.4;
  streamers = smoothstep(0.3, 0.85, streamers);
  float power = uCorona * (0.82 + 0.5 * uPulse + 0.18 * uFocus);
  float halo = exp(-beyond * 7.5) * (0.12 + 1.15 * streamers * streamers) + exp(-beyond * 24.0) * 0.55;
  color += uGlow * halo * power;
  float rim = exp(-beyond * 130.0) * (0.55 + 0.75 * streamers) + exp(-beyond * 38.0) * 0.25;
  color += uRim * rim * power;

  // The light of the eye on the clouds, while there is no other. The skin goes over it
  color += uGlow * uIris * exp(-beyond * 9.0) * 0.22 * uLid * (1.0 - uCorona);

  // What has the eclipse for a head: arms, seen only because they hide the light
  float shade = 0.0;
  float covered = 0.0;
  // Distance to the whole outline, body and arms, with every inner corner rounded: a sum of exponentials
  float blend = exp(-beyond * WEB);
  vec3 edge = vec3(0.0);
  for (float i = 0.0; i < ARMS; i++) {
    if (uArms <= 0.0 || r < R - uPixel) break;
    float seed = hash(i + 3.0);
    float reach = (0.3 + 0.62 * hash(i + 17.0)) * uArms;
    float along = beyond / max(reach, 1e-3);
    if (along > 1.0) continue;
    float sway = 0.16 * sin(beyond * 8.0 - uFlow * (0.24 + 0.2 * seed) + seed * 40.0)
      + (seed - 0.5) * 2.4 * along * along * reach
      + 0.42 * along * along * sin(uFlow * 0.13 + seed * 17.0);
    float away = mod(angle - (i + 0.65 * seed) * 2.0 * PI / ARMS - sway + PI, 2.0 * PI) - PI;
    float side = away * r;
    // Broad where it leaves the body, like a root
    float width = (0.036 + 0.022 * seed) * pow(1.0 - along, 0.75) + 0.0015 + 0.022 * exp(-beyond * 22.0) * uArms;
    float inside = smoothstep(width + uPixel, width - uPixel, abs(side));
    blend += exp(-(abs(side) - width) * WEB);
    if (inside <= 0.0) continue;
    // A round body: its back rises towards the middle, and turns away from the lamp above on the other side
    float across = clamp(side / width, -1.0, 1.0);
    float back = sqrt(1.0 - across * across);
    float lamp = max(0.0, dot(vec2(-dir.y, dir.x), vec2(-0.35, 0.94)) * across * 0.95 + back * 0.2);
    float skin = 0.65 + 0.7 * texture2D(uNoise, vec2(beyond * 1.1 + seed, across * 0.09 + seed * 3.0)).r;
    // A faint edge, for where one arm passes over another
    float line = exp(-(width - abs(side)) / (0.0022 + uPixel)) * 0.4;
    float halfway = pow(abs(across), 3.0) * 0.07;
    // Suckers in a row that narrows with the arm: only the lower lip of each catches the light
    vec2 cup = vec2((across - 0.45) * 1.15, fract(pow(along, 0.8) * 15.0) - 0.5);
    float lip = smoothstep(0.32, 0.25, length(cup)) * smoothstep(0.15, 0.23, length(cup)) * (0.35 + 0.65 * smoothstep(0.2, -0.25, cup.y));
    float near = exp(-beyond * 4.2);
    vec3 lit = (mix(uGlow, uRim, 0.35 * near) * line * 0.75
      + uGlow * (halfway + 0.13 * lamp * skin + lip * 0.13 * smoothstep(1.0, 0.7, along))) * (0.16 + near) * power;
    // At the root it is still the skin of the body, and there is no line where one becomes the other
    float free = smoothstep(0.0, 0.12, beyond);
    // Where one passes over another, it leaves its shadow
    edge *= 1.0 - 0.75 * free * smoothstep(width * 1.5, width, abs(side));
    edge = mix(edge, lit, inside);
    shade = max(shade, inside * free);
    covered = max(covered, inside);
  }
  // The skin of the body: as dark and matte as the arms, so that nothing but the iris shines
  vec3 flesh = uGlow * (0.014 + 0.026 * max(0.0, dot(dir, vec2(-0.35, 0.94)))) * power + uDeep * 0.025;
  // The outline: skin between the roots, and the thin wet line that the eclipse behind lights along all of it
  if (uArms > 0.0 && r >= R - uPixel) {
    float outside = -log(blend) / WEB;
    // The light that escapes hugs this outline, and not only the round body
    float close = max(outside, 0.0);
    color += (uRim * 0.75 * exp(-close * 55.0) + uGlow * 0.55 * exp(-close * 17.0)) * exp(-beyond * 9.0) * (0.55 + 0.75 * streamers) * power;
    float solid = max(covered, smoothstep(uPixel, -uPixel, outside));
    vec3 skin = mix(flesh, edge, shade);
    skin += mix(uGlow, uRim, 0.4) * exp(min(outside, 0.0) / (0.0024 + uPixel)) * (0.14 + 0.8 * exp(-beyond * 4.2)) * 0.75 * power;
    color = mix(color, skin, solid);
  }

  // The body of the eclipse, and the eye in it
  if (disc > 0.0) {
    // The skin stops at a clean cut: a black ring holds the eye
    float socket = smoothstep(-uPixel, uPixel, r - R * SOCKET) * min(1.0, uArms * 4.0);
    vec3 inner = flesh * socket;
    if (uIris > 0.0) inner += drawEye(p / R, r / R) * uIris * (1.0 - socket);
    color = mix(color, inner, disc);
  }
  color += (uRim * 0.35 + uGlow * 0.5) * shock;

  color = 1.0 - exp(-color * 1.5);
  // Interleaved noise of two levels breaks the bands of the dark gradients, and is too fine to be seen
  float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  color += (dither - 0.5) * 2.0 / 255.0;
  gl_FragColor = vec4(color + vec3(0.006, 0.012, 0.016), 1.0);
}
`
